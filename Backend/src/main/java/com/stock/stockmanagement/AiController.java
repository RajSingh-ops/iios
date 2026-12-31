package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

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

    private User getUser(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }
        return userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, Object>> chat(
            Authentication auth,
            @RequestBody Map<String, String> body) {

        Map<String, Object> response = new LinkedHashMap<>();
        User user = getUser(auth);

        try {
            String userMessage = body.get("message");

            if (userMessage == null || userMessage.isBlank()) {
                response.put("error", "Message cannot be empty");
                return ResponseEntity.badRequest().body(response);
            }

            List<StockTransaction> transactions = stockTransactionRepository.findAllByUserIdOrderByTransactionDateDesc(user.id);

            Map<String, Object> balanceStats = calculateBalance(user, transactions);

            String aiResponse = aiService.ask(userMessage + "\nBalance Stats: " + balanceStats, user.id);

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
            Authentication auth,
            @RequestBody Map<String, Object> body) {
        
        Map<String, Object> response = new LinkedHashMap<>();
        User user = getUser(auth);
        try {
            String product = (String) body.get("product");
            int bp = Integer.parseInt(body.get("bp").toString());
            int sp = Integer.parseInt(body.get("sp").toString());

            String aiResponse = aiService.optimizePrice(product, bp, sp, user.id);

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
