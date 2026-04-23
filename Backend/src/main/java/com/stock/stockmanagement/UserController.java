package com.stock.stockmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.annotation.PostConstruct;
import java.util.Optional;
import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private StockTransactionRepository stockTransactionRepository;

    @PostConstruct
    public void migrateData() {
        Optional<User> rajOpt = userRepository.findByUsername("Raj");
        User raj;
        if (rajOpt.isEmpty()) {
            raj = new User();
            raj.username = "Raj";
            raj.password = "password";
            raj.startingBalance = 10000;
            raj = userRepository.save(raj);
            System.out.println("Created default user: Raj");
        } else {
            raj = rajOpt.get();
        }

        List<Stock> orphanedStocks = stockRepository.findAll().stream()
            .filter(s -> s.user == null)
            .toList();
        for (Stock s : orphanedStocks) {
            s.user = raj;
        }
        if (!orphanedStocks.isEmpty()) {
            stockRepository.saveAll(orphanedStocks);
            System.out.println("Migrated " + orphanedStocks.size() + " orphaned stocks to Raj.");
        }

        List<StockTransaction> orphanedTx = stockTransactionRepository.findAll().stream()
            .filter(t -> t.user == null)
            .toList();
        for (StockTransaction t : orphanedTx) {
            t.user = raj;
        }
        if (!orphanedTx.isEmpty()) {
            stockTransactionRepository.saveAll(orphanedTx);
            System.out.println("Migrated " + orphanedTx.size() + " orphaned transactions to Raj.");
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User loginReq) {
        Optional<User> userOpt = userRepository.findByUsername(loginReq.username);
        if (userOpt.isPresent() && userOpt.get().password.equals(loginReq.password)) {
            return ResponseEntity.ok(userOpt.get());
        }
        return ResponseEntity.status(401).body("Invalid credentials");
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User req) {
        if (userRepository.findByUsername(req.username).isPresent()) {
            return ResponseEntity.badRequest().body("Username already exists");
        }
        User user = new User();
        user.username = req.username;
        user.password = req.password;
        if (req.startingBalance > 0) {
            user.startingBalance = req.startingBalance;
        }
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }
}
