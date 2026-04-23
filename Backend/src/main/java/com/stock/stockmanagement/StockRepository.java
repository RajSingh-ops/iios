package com.stock.stockmanagement;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StockRepository extends JpaRepository<Stock, Long> {
    List<Stock> findByUserIdAndProContainingIgnoreCase(Long userId, String pro);
    List<Stock> findByUserIdAndType1ContainingIgnoreCase(Long userId, String type1);
    List<Stock> findByUserIdAndQtyLessThanEqual(Long userId, int qty);
    Optional<Stock> findByUserIdAndProIgnoreCase(Long userId, String pro);
    List<Stock> findByUserId(Long userId);
}
