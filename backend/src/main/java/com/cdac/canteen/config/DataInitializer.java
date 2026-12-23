package com.cdac.canteen.config;

import com.cdac.canteen.entity.*;
import com.cdac.canteen.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Seeds default menu items, demo accounts, and sample orders when the database is empty.
 * This ensures the project can be demonstrated immediately after setup.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final MenuItemRepository menuItemRepository;
    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;
    private final OrderRepository orderRepository;
    private final WalletTransactionRepository walletTransactionRepository;
    private final FeedbackRepository feedbackRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataInitializer(MenuItemRepository menuItemRepository,
                           AdminRepository adminRepository,
                           StudentRepository studentRepository,
                           OrderRepository orderRepository,
                           WalletTransactionRepository walletTransactionRepository,
                           FeedbackRepository feedbackRepository,
                           BCryptPasswordEncoder passwordEncoder) {
        this.menuItemRepository = menuItemRepository;
        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
        this.orderRepository = orderRepository;
        this.walletTransactionRepository = walletTransactionRepository;
        this.feedbackRepository = feedbackRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedMenuItems();
        seedDefaultAdmin();
        seedDemoStudentsAndOrders();
    }

    private void seedMenuItems() {
        if (menuItemRepository.count() > 0) {
            return;
        }

        List<MenuItem> items = List.of(
                new MenuItem("Veg Thali", "Meals", 90.0,
                        "Wholesome meal with dal, seasonal sabzi, steamed rice, 3 rotis, and fresh salad.",
                        "thali", true, true, 18),
                new MenuItem("Rajma Chawal", "Meals", 70.0,
                        "Slow-cooked Punjabi rajma served hot over fragrant steamed basmati rice.",
                        "rajma", true, false, 14),
                new MenuItem("Samosa", "Snacks", 20.0,
                        "Crispy golden pastry stuffed with spiced potatoes, served with mint & tamarind chutney.",
                        "samosa", true, true, 32),
                new MenuItem("Veg Sandwich", "Snacks", 50.0,
                        "Grilled triple-layer sandwich loaded with fresh veggies, butter, and green chutney.",
                        "sandwich", true, false, 15),
                new MenuItem("Masala Chai", "Drinks", 15.0,
                        "Freshly brewed Indian milk tea infused with crushed ginger and green cardamom.",
                        "masala_chai", true, true, 45),
                new MenuItem("Filter Coffee", "Drinks", 40.0,
                        "Rich, frothy South Indian style coffee perfect for coding marathons.",
                        "filter_coffee", true, false, 22),
                new MenuItem("Daal Chawal", "Meals", 55.0,
                        "Comforting home-style yellow dal tadka paired with steamed rice and pickle.",
                        "daal_chawal", true, false, 11),
                new MenuItem("Aloo Paratha", "Breakfast", 45.0,
                        "Hot tandoori stuffed potato paratha served with fresh curd and butter.",
                        "aloo_paratha", true, false, 19),
                new MenuItem("Veg Maggi", "Snacks", 40.0,
                        "Campus favourite masala Maggi tossed with crunchy carrots, peas, and capsicum.",
                        "veg_maggi", true, false, 27),
                new MenuItem("Hot Chocolate", "Drinks", 55.0,
                        "Creamy rich cocoa served piping hot for evening study breaks.",
                        "hot_choc", true, false, 9)
        );

        menuItemRepository.saveAll(items);
    }

    private void seedDefaultAdmin() {
        if (adminRepository.count() > 0) {
            return;
        }

        Admin admin = new Admin();
        admin.setName("Canteen Manager");
        admin.setEmail("admin@cdac.in");
        admin.setEmployeeId("EMP-CDAC-01");
        admin.setPassword(passwordEncoder.encode("Admin@123"));
        adminRepository.save(admin);
    }

    private void seedDemoStudentsAndOrders() {
        if (studentRepository.count() > 0) {
            return;
        }

        Student student1 = new Student();
        student1.setStudentId("PGD2026001");
        student1.setCategory("PG Diploma");
        student1.setFullName("Aarav Sharma");
        student1.setEmail("aarav.sharma@cdac.in");
        student1.setPhone("9876543210");
        student1.setPassword(passwordEncoder.encode("Student@123"));
        student1.setWalletBalance(500.0);
        student1 = studentRepository.save(student1);

        WalletTransaction initTx1 = new WalletTransaction();
        initTx1.setStudent(student1);
        initTx1.setType("CREDIT");
        initTx1.setAmount(500.0);
        initTx1.setDescription("Initial Campus Wallet Top-Up");
        initTx1.setBalanceAfter(500.0);
        walletTransactionRepository.save(initTx1);

        Student student2 = new Student();
        student2.setStudentId("MCA2026012");
        student2.setCategory("MCA");
        student2.setFullName("Priya Verma");
        student2.setEmail("priya.verma@cdac.in");
        student2.setPhone("9876501234");
        student2.setPassword(passwordEncoder.encode("Student@123"));
        student2.setWalletBalance(300.0);
        student2 = studentRepository.save(student2);

        WalletTransaction initTx2 = new WalletTransaction();
        initTx2.setStudent(student2);
        initTx2.setType("CREDIT");
        initTx2.setAmount(300.0);
        initTx2.setDescription("Initial Campus Wallet Top-Up");
        initTx2.setBalanceAfter(300.0);
        walletTransactionRepository.save(initTx2);

        // Seed sample historical orders so Admin Dashboard charts & tables are populated immediately
        List<MenuItem> menu = menuItemRepository.findAllByOrderByIdAsc();
        if (menu.size() >= 5 && orderRepository.count() == 0) {
            createSampleOrder(student1, "CC-1001", "Completed", "UPI", "Paid (UPI Demo)",
                    LocalDateTime.now().minusDays(2), menu.get(0), 1, menu.get(4), 1);
            createSampleOrder(student2, "CC-1002", "Completed", "Cash at Counter", "Paid (Cash)",
                    LocalDateTime.now().minusDays(1), menu.get(2), 2, menu.get(5), 1);
            createSampleOrder(student1, "CC-1003", "Preparing", "UPI", "Paid (UPI Demo)",
                    LocalDateTime.now().minusMinutes(15), menu.get(1), 1, menu.get(4), 2);
        }

        if (feedbackRepository.count() == 0) {
            Feedback fb = new Feedback();
            fb.setStudent(student1);
            fb.setRating(5);
            fb.setCategory("Food Quality");
            fb.setComment("Masala Chai and Veg Thali are always fresh and affordable!");
            fb.setAdminReply("Thank you Aarav! Glad you enjoyed the meals.");
            feedbackRepository.save(fb);
        }
    }

    private void createSampleOrder(Student student, String code, String status, String payMethod,
                                   String payStatus, LocalDateTime createdAt,
                                   MenuItem item1, int qty1, MenuItem item2, int qty2) {
        CanteenOrder order = new CanteenOrder();
        order.setOrderCode(code);
        order.setStudent(student);
        order.setPaymentMethod(payMethod);
        order.setPaymentStatus(payStatus);
        order.setTransactionId("TXN" + (10000000 + (int) (Math.random() * 89999999)));
        order.setOrderStatus(status);
        order.setNotes("Campus counter pickup");
        order.setCreatedAt(createdAt);

        OrderItem oi1 = new OrderItem();
        oi1.setMenuItemId(item1.getId());
        oi1.setItemName(item1.getName());
        oi1.setItemCategory(item1.getCategory());
        oi1.setUnitPrice(item1.getPrice());
        oi1.setQuantity(qty1);
        oi1.setSubtotal(item1.getPrice() * qty1);
        order.addItem(oi1);

        OrderItem oi2 = new OrderItem();
        oi2.setMenuItemId(item2.getId());
        oi2.setItemName(item2.getName());
        oi2.setItemCategory(item2.getCategory());
        oi2.setUnitPrice(item2.getPrice());
        oi2.setQuantity(qty2);
        oi2.setSubtotal(item2.getPrice() * qty2);
        order.addItem(oi2);

        order.setTotalItems(qty1 + qty2);
        order.setTotalAmount(oi1.getSubtotal() + oi2.getSubtotal());
        orderRepository.save(order);
    }
}
