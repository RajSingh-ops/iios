package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import org.springframework.ai.vectorstore.VectorStore;
import java.util.Optional;

@Service
public class StockService {
    @Autowired
    private VectorStore vectorStore;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private StockTransactionRepository stockTransactionRepository;

    @Transactional
    public Stock addOrUpdateStock(User user, String name, int qty, int bp, int sp) {
        Optional<Stock> existing = stockRepository.findByUserIdAndProIgnoreCase(user.id, name);

        Stock stock;
        if (existing.isPresent()) {
            stock = existing.get();
            stock.qty += qty;
            if (bp > 0) stock.bp = bp;
            if (sp > 0) stock.sp = sp;
        } else {
            stock = new Stock();
            stock.user = user;
            stock.pro = name;
            stock.qty = qty;
            stock.bp = bp;
            stock.sp = sp;
        }
        stock = stockRepository.save(stock);

        StockTransaction tx = new StockTransaction();
        tx.user = user;
        tx.pro = stock.pro;
        tx.type = "IN";
        tx.qty = qty;
        tx.pricePerUnit = stock.bp;
        tx.note = "Stock entry";
        tx.stock = stock;
        stockTransactionRepository.save(tx);

        //chunking embedding adding to vector db through spring ai
        vectorStore.add(List.of(stock));
        return stock;
    }

    @Transactional
    public String sellStock(User user, String name, int qty) {
        Optional<Stock> existing = stockRepository.findByUserIdAndProIgnoreCase(user.id, name);
        if (existing.isEmpty()) {
            return "NOT FOUND: " + name;
        }
        Stock stock = existing.get();
        if (stock.qty < qty) {
            return "NOT ENOUGH STOCK: " + name + " (have " + stock.qty + ", need " + qty + ")";
        }

        stock.qty -= qty;

        StockTransaction tx = new StockTransaction();
        tx.user = user;
        tx.pro = stock.pro;
        tx.type = "OUT";
        tx.qty = qty;
        tx.pricePerUnit = stock.sp;
        tx.note = "Bulk sell";
        tx.stock = stock;
        stockTransactionRepository.save(tx);

        if (stock.qty == 0) {
            stockRepository.deleteById(stock.id);
        } else {
            stockRepository.save(stock);
        }
        return null;
    }
}
