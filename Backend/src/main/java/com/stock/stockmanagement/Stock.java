package com.stock.stockmanagement;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Stock {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String pro;
    public String type1;
    public int qty;
    public int bp;
    public int sp;
    public int lowStockAlert;

    @ManyToOne
    @JoinColumn(name = "user_id")
    public User user;

    public LocalDateTime createdAt;
    public LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
