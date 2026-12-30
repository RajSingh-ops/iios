package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class StockService {
    @Autowired
    private VectorStore vectorStore;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private StockTransactionRepository stockTransactionRepository;
    //for chunking we need this
    TokenTextSplitter splitter = TokenTextSplitter.builder().build();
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

        //embedding adding to vector db through spring ai
        syncStockEmbedding(stock);
        return stock;
    }

    public void syncStockEmbedding(Stock stock) {
        // Deterministic UUID so re-adding/updating replaces the same row instead of creating duplicates
        String docId = UUID.nameUUIDFromBytes(("stock-" + stock.id).getBytes(StandardCharsets.UTF_8)).toString();
        vectorStore.delete(List.of(docId));
        Document doc = Document.builder()
                .id(docId)
                .text("Product: " + stock.pro + ", Qty: " + stock.qty + ", Buying Price: " + stock.bp + ", Selling Price: " + stock.sp)
                .metadata(Map.of(
                        "userId", String.valueOf(stock.user.id),
                        "stockId", String.valueOf(stock.id)
                ))
                .build();
        vectorStore.add(List.of(doc));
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

        stockRepository.save(stock);
        syncStockEmbedding(stock);
        return null;
    }
}
