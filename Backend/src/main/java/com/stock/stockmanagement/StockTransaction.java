package com.stock.stockmanagement;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class StockTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    public String pro;
    public String type;
    public int qty;
    public int pricePerUnit;
    public String note;

    @ManyToOne
    @JoinColumn(name = "user_id")
    public User user;

    public LocalDateTime transactionDate;

    @ManyToOne
    @JoinColumn(name = "stock_id")
    public Stock stock;

    @PrePersist
    protected void onCreate() {
        transactionDate = LocalDateTime.now();
    }
}
