package com.cdac.canteen.service;

import com.cdac.canteen.dto.CreateOrderRequest;
import com.cdac.canteen.entity.CanteenOrder;
import com.cdac.canteen.entity.MenuItem;
import com.cdac.canteen.entity.OrderItem;
import com.cdac.canteen.entity.Student;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.MenuItemRepository;
import com.cdac.canteen.repository.OrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private static final List<String> VALID_PAYMENT_METHODS = List.of("Campus Wallet", "UPI", "Cash at Counter");
    private static final List<String> VALID_STATUSES = List.of("Placed", "Preparing", "Ready", "Completed", "Cancelled");

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter ISO_DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("hh:mm a");

    private final OrderRepository orderRepository;
    private final MenuItemRepository menuItemRepository;
    private final WalletService walletService;

    public OrderService(OrderRepository orderRepository,
                        MenuItemRepository menuItemRepository,
                        WalletService walletService) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
        this.walletService = walletService;
    }

    @Transactional
    public Map<String, Object> placeOrder(Student student, CreateOrderRequest request) {
        String paymentMethod = request.getPaymentMethod().trim();
        if (!VALID_PAYMENT_METHODS.contains(paymentMethod)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Invalid payment method. Choose Campus Wallet, UPI, or Cash at Counter.");
        }

        CanteenOrder order = new CanteenOrder();
        String orderCode = "CC-" + (1000 + (int) (Math.random() * 9000)) + UUID.randomUUID().toString().substring(0, 2).toUpperCase();
        String transactionId = "TXN" + System.currentTimeMillis();

        int totalItems = 0;
        double totalAmount = 0.0;

        for (CreateOrderRequest.OrderItemRequest itemReq : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(itemReq.getMenuItemId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND,
                            "One of the items in your cart no longer exists on the menu."));

            if (!Boolean.TRUE.equals(menuItem.getAvailable())) {
                throw new ApiException(HttpStatus.BAD_REQUEST,
                        menuItem.getName() + " is currently unavailable. Please remove it from your cart.");
            }

            int qty = itemReq.getQuantity();
            double subtotal = menuItem.getPrice() * qty;

            OrderItem orderItem = new OrderItem();
            orderItem.setMenuItemId(menuItem.getId());
            orderItem.setItemName(menuItem.getName());
            orderItem.setItemCategory(menuItem.getCategory());
            orderItem.setUnitPrice(menuItem.getPrice());
            orderItem.setQuantity(qty);
            orderItem.setSubtotal(subtotal);
            order.addItem(orderItem);

            totalItems += qty;
            totalAmount += subtotal;

            // Update sold count for popularity stats
            menuItem.setSoldCount((menuItem.getSoldCount() == null ? 0 : menuItem.getSoldCount()) + qty);
            menuItemRepository.save(menuItem);
        }

        String paymentStatus;
        if ("Campus Wallet".equals(paymentMethod)) {
            walletService.debitForOrder(student, totalAmount, orderCode);
            paymentStatus = "Paid (Wallet)";
        } else if ("UPI".equals(paymentMethod)) {
            paymentStatus = "Paid (UPI Demo)";
        } else {
            paymentStatus = "Pay at Counter";
        }

        order.setOrderCode(orderCode);
        order.setStudent(student);
        order.setTotalItems(totalItems);
        order.setTotalAmount(totalAmount);
        order.setPaymentMethod(paymentMethod);
        order.setPaymentStatus(paymentStatus);
        order.setTransactionId(transactionId);
        order.setOrderStatus("Placed");
        order.setNotes(request.getNotes() != null ? request.getNotes().trim() : "");

        CanteenOrder saved = orderRepository.save(order);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Order placed successfully!");
        response.put("order", toOrderDto(saved));
        response.put("walletBalance", student.getWalletBalance());
        return response;
    }

    public List<Map<String, Object>> getStudentOrders(Student student, String date, String status) {
        return orderRepository.findByStudentIdOrderByCreatedAtDesc(student.getId()).stream()
                .filter(o -> date == null || date.isBlank() || o.getCreatedAt().format(ISO_DATE_FMT).equals(date.trim()))
                .filter(o -> status == null || status.isBlank() || status.equalsIgnoreCase("All")
                        || o.getOrderStatus().equalsIgnoreCase(status.trim()))
                .map(this::toOrderDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> cancelStudentOrder(Student student, Long orderId) {
        CanteenOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));

        if (!order.getStudent().getId().equals(student.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own orders.");
        }

        if (!"Placed".equals(order.getOrderStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Order cannot be cancelled once it is already " + order.getOrderStatus() + ".");
        }

        order.setOrderStatus("Cancelled");

        if ("Campus Wallet".equals(order.getPaymentMethod()) && !"Refunded".equals(order.getPaymentStatus())) {
            walletService.refundForOrder(student, order.getTotalAmount(), order.getOrderCode());
            order.setPaymentStatus("Refunded to Wallet");
        } else if ("UPI".equals(order.getPaymentMethod())) {
            order.setPaymentStatus("Refund Initiated");
        } else {
            order.setPaymentStatus("Cancelled");
        }

        CanteenOrder saved = orderRepository.save(order);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", "Order cancelled successfully.");
        response.put("order", toOrderDto(saved));
        response.put("walletBalance", student.getWalletBalance());
        return response;
    }

    public List<Map<String, Object>> getAllOrders(String status, String search) {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(o -> status == null || status.isBlank() || status.equalsIgnoreCase("All")
                        || o.getOrderStatus().equalsIgnoreCase(status.trim()))
                .filter(o -> search == null || search.isBlank()
                        || o.getOrderCode().toLowerCase().contains(search.trim().toLowerCase())
                        || o.getStudent().getFullName().toLowerCase().contains(search.trim().toLowerCase())
                        || o.getStudent().getStudentId().toLowerCase().contains(search.trim().toLowerCase()))
                .map(this::toOrderDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> updateOrderStatus(Long orderId, String newStatus) {
        String status = newStatus.trim();
        if (!VALID_STATUSES.contains(status)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid order status: " + status);
        }

        CanteenOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Order not found."));

        String previousStatus = order.getOrderStatus();
        order.setOrderStatus(status);

        // If Cash at Counter order is marked Completed, mark payment as Paid
        if ("Completed".equals(status) && "Cash at Counter".equals(order.getPaymentMethod())) {
            order.setPaymentStatus("Paid (Cash)");
        }

        // If cancelling a Wallet-paid order that wasn't already cancelled, refund student wallet
        if ("Cancelled".equals(status) && !"Cancelled".equals(previousStatus)) {
            if ("Campus Wallet".equals(order.getPaymentMethod()) && !order.getPaymentStatus().contains("Refund")) {
                walletService.refundForOrder(order.getStudent(), order.getTotalAmount(), order.getOrderCode());
                order.setPaymentStatus("Refunded to Wallet");
            } else if ("UPI".equals(order.getPaymentMethod())) {
                order.setPaymentStatus("Refund Initiated");
            } else if ("Cash at Counter".equals(order.getPaymentMethod())) {
                order.setPaymentStatus("Cancelled");
            }
        }

        CanteenOrder saved = orderRepository.save(order);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", order.getOrderCode() + " updated to " + status);
        response.put("order", toOrderDto(saved));
        return response;
    }

    public Map<String, Object> toOrderDto(CanteenOrder order) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", order.getId());
        map.put("orderId", order.getOrderCode());
        map.put("orderCode", order.getOrderCode());
        map.put("transactionId", order.getTransactionId());
        map.put("studentName", order.getStudent().getFullName());
        map.put("studentId", order.getStudent().getStudentId());
        map.put("category", order.getStudent().getCategory());
        map.put("totalItems", order.getTotalItems());
        map.put("totalAmount", order.getTotalAmount());
        map.put("paymentMethod", order.getPaymentMethod());
        map.put("paymentStatus", order.getPaymentStatus());
        map.put("orderStatus", order.getOrderStatus());
        map.put("notes", order.getNotes());
        map.put("orderDate", order.getCreatedAt().format(DATE_FMT));
        map.put("isoDate", order.getCreatedAt().format(ISO_DATE_FMT));
        map.put("orderTime", order.getCreatedAt().format(TIME_FMT));
        map.put("createdAt", order.getCreatedAt());

        String itemsSummary = order.getItems().stream()
                .map(i -> i.getQuantity() > 1 ? i.getItemName() + " x " + i.getQuantity() : i.getItemName())
                .collect(Collectors.joining(", "));
        map.put("itemsSummary", itemsSummary);

        List<Map<String, Object>> itemList = order.getItems().stream().map(item -> {
            Map<String, Object> itemMap = new LinkedHashMap<>();
            itemMap.put("id", item.getId());
            itemMap.put("menuItemId", item.getMenuItemId());
            itemMap.put("name", item.getItemName());
            itemMap.put("category", item.getItemCategory());
            itemMap.put("price", item.getUnitPrice());
            itemMap.put("quantity", item.getQuantity());
            itemMap.put("subtotal", item.getSubtotal());
            return itemMap;
        }).collect(Collectors.toList());

        map.put("items", itemList);
        return map;
    }
}
