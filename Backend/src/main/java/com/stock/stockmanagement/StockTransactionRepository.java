package com.stock.stockmanagement;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StockTransactionRepository extends JpaRepository<StockTransaction, Long> {
    List<StockTransaction> findByUserIdAndType(Long userId, String type);
    List<StockTransaction> findByUserIdAndStockId(Long userId, Long stockId);
    List<StockTransaction> findAllByUserIdOrderByTransactionDateDesc(Long userId);
    List<StockTransaction> findByUserIdAndTypeOrderByTransactionDateDesc(Long userId, String type);
    List<StockTransaction> findAllByUserId(Long userId);
}
