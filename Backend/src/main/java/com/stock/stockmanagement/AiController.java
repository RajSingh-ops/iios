package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/ai")
public class AiController {

    @Autowired
    private AiService aiService;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private StockTransactionRepository stockTransactionRepository;

    @Autowired
    private UserRepository userRepository;

    private User getUser(Long userId) {
        if (userId == null) throw new RuntimeException("Missing X-User-Id header");
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestBody Map<String, String> body) {

        Map<String, Object> response = new LinkedHashMap<>();

        try {
            User user = getUser(userId);
            String userMessage = body.get("message");

            if (userMessage == null || userMessage.isBlank()) {
                response.put("error", "Message cannot be empty");
                return ResponseEntity.badRequest().body(response);
            }

            List<Stock> stocks = stockRepository.findByUserId(user.id);
            List<StockTransaction> transactions = stockTransactionRepository.findAllByUserIdOrderByTransactionDateDesc(user.id);

            Map<String, Object> balanceStats = calculateBalance(user, transactions);

            String inventoryContext = aiService.buildInventoryContext(stocks, transactions, balanceStats);

            String aiResponse = aiService.chat(userMessage, inventoryContext);

            response.put("reply", aiResponse);
            response.put("model", "AI Assistant");
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("error", "AI service error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/optimize-price")
    public ResponseEntity<Map<String, Object>> optimizePrice(
            @RequestHeader(value = "X-User-Id", required = false) Long userId,
            @RequestBody Map<String, Object> body) {
        
        Map<String, Object> response = new LinkedHashMap<>();
        try {
            User user = getUser(userId);
            String product = (String) body.get("product");
            int bp = Integer.parseInt(body.get("bp").toString());
            int sp = Integer.parseInt(body.get("sp").toString());

            String aiResponse = aiService.optimizePrice(product, bp, sp);

            response.put("advice", aiResponse);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        } catch (Exception e) {
            response.put("error", "AI service error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("available", true);
        status.put("provider", "OpenRouter");
        return ResponseEntity.ok(status);
    }

    private Map<String, Object> calculateBalance(User user, List<StockTransaction> allTx) {
        Map<String, Object> stats = new LinkedHashMap<>();
        int startingBalance = user.startingBalance;
        int totalSpent = 0;
        int totalEarned = 0;

        for (StockTransaction tx : allTx) {
            if ("IN".equalsIgnoreCase(tx.type)) {
                totalSpent += tx.qty * tx.pricePerUnit;
            } else if ("OUT".equalsIgnoreCase(tx.type)) {
                totalEarned += tx.qty * tx.pricePerUnit;
            }
        }

        stats.put("startingBalance", startingBalance);
        stats.put("totalSpent", totalSpent);
        stats.put("totalEarned", totalEarned);
        stats.put("currentBalance", startingBalance - totalSpent + totalEarned);
        stats.put("profit", totalEarned - totalSpent);

        return stats;
    }
}
