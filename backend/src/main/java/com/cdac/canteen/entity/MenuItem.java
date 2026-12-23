package com.cdac.canteen.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "menu_items")
public class MenuItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 50)
    private String category; // Breakfast, Meals, Snacks, Drinks

    @Column(nullable = false)
    private Double price;

    @Column(length = 500)
    private String description;

    @Column(name = "image_key", length = 500)
    private String imageKey; // Local asset key (e.g., "thali") or image URL

    @Column(nullable = false)
    private Boolean available = true;

    @Column(nullable = false)
    private Boolean special = false;

    @Column(name = "sold_count", nullable = false)
    private Integer soldCount = 0;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    public MenuItem() {
    }

    public MenuItem(String name, String category, Double price, String description,
                    String imageKey, Boolean available, Boolean special, Integer soldCount) {
        this.name = name;
        this.category = category;
        this.price = price;
        this.description = description;
        this.imageKey = imageKey;
        this.available = available;
        this.special = special;
        this.soldCount = soldCount;
    }

    @PrePersist
    protected void onCreate() {
        if (this.createdAt == null) {
            this.createdAt = LocalDateTime.now();
        }
        if (this.available == null) {
            this.available = true;
        }
        if (this.special == null) {
            this.special = false;
        }
        if (this.soldCount == null) {
            this.soldCount = 0;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageKey() {
        return imageKey;
    }

    public void setImageKey(String imageKey) {
        this.imageKey = imageKey;
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }

    public Boolean getSpecial() {
        return special;
    }

    public void setSpecial(Boolean special) {
        this.special = special;
    }

    public Integer getSoldCount() {
        return soldCount;
    }

    public void setSoldCount(Integer soldCount) {
        this.soldCount = soldCount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
