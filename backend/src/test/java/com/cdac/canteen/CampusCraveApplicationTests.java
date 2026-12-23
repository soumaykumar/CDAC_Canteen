package com.cdac.canteen;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CampusCraveApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthAndSeededMenuShouldWork() throws Exception {
        mockMvc.perform(get("/"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(8))));
    }

    @Test
    void fullStudentAndAdminEndToEndFlowShouldWork() throws Exception {
        // 1. Register a new student
        Map<String, Object> registerBody = Map.of(
                "category", "PG Diploma",
                "studentId", "PGD2026999",
                "fullName", "Test Student",
                "email", "test.student@cdac.in",
                "phone", "9876543211",
                "password", "Password@123"
        );

        mockMvc.perform(post("/api/users/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerBody)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value("PGD2026999"));

        // 2. Login as student
        Map<String, Object> loginBody = Map.of(
                "category", "PG Diploma",
                "studentId", "PGD2026999",
                "password", "Password@123"
        );

        MvcResult loginRes = mockMvc.perform(post("/api/users/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(loginBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andReturn();

        String studentToken = objectMapper.readTree(loginRes.getResponse().getContentAsString()).get("token").asText();

        // 3. Add ₹200 to Campus Wallet
        mockMvc.perform(post("/api/wallet/add")
                        .header("X-Auth-Token", studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("amount", 200, "paymentMode", "UPI (Demo)"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(200.0));

        // 4. Fetch menu and place an order using Campus Wallet
        MvcResult menuRes = mockMvc.perform(get("/api/menu"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode firstMenuItem = objectMapper.readTree(menuRes.getResponse().getContentAsString()).get(0);
        long menuItemId = firstMenuItem.get("id").asLong();
        double price = firstMenuItem.get("price").asDouble();

        Map<String, Object> orderBody = Map.of(
                "paymentMethod", "Campus Wallet",
                "notes", "No onions please",
                "items", List.of(Map.of("menuItemId", menuItemId, "quantity", 1))
        );

        MvcResult orderRes = mockMvc.perform(post("/api/orders")
                        .header("X-Auth-Token", studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(orderBody)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.order.orderStatus").value("Placed"))
                .andExpect(jsonPath("$.walletBalance").value(200.0 - price))
                .andReturn();

        long orderDbId = objectMapper.readTree(orderRes.getResponse().getContentAsString())
                .get("order").get("id").asLong();

        // 5. Submit student feedback
        MvcResult fbRes = mockMvc.perform(post("/api/feedback")
                        .header("X-Auth-Token", studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "rating", 5,
                                "category", "Food Quality",
                                "comment", "Super tasty food and fast pickup!"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();

        long feedbackId = objectMapper.readTree(fbRes.getResponse().getContentAsString())
                .get("feedback").get("id").asLong();

        // 6. Admin Login
        MvcResult adminLoginRes = mockMvc.perform(post("/api/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@cdac.in",
                                "password", "Admin@123"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", notNullValue()))
                .andReturn();

        String adminToken = objectMapper.readTree(adminLoginRes.getResponse().getContentAsString()).get("token").asText();

        // 7. Admin updates order status to Ready -> student sees Ready
        mockMvc.perform(patch("/api/admin/orders/" + orderDbId + "/status")
                        .header("X-Auth-Token", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("status", "Ready"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.order.orderStatus").value("Ready"));

        mockMvc.perform(get("/api/orders/my").header("X-Auth-Token", studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderStatus").value("Ready"));

        // 8. Admin replies to feedback & checks dashboard KPIs
        mockMvc.perform(patch("/api/admin/feedback/" + feedbackId + "/reply")
                        .header("X-Auth-Token", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reply", "Thank you for the kind words!"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.feedback.adminReply").value("Thank you for the kind words!"));

        mockMvc.perform(get("/api/admin/dashboard").header("X-Auth-Token", adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.activeStudents", greaterThanOrEqualTo(3)));

        // 9. Admin adds & deletes a menu item
        MvcResult newMenuRes = mockMvc.perform(post("/api/admin/menu")
                        .header("X-Auth-Token", adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Paneer Roll",
                                "category", "Snacks",
                                "price", 65,
                                "description", "Spiced paneer wrapped in soft paratha.",
                                "imageKey", "food",
                                "available", true,
                                "special", false
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Paneer Roll"))
                .andReturn();

        long createdMenuId = objectMapper.readTree(newMenuRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/admin/menu/" + createdMenuId).header("X-Auth-Token", adminToken))
                .andExpect(status().isOk());
    }
}
