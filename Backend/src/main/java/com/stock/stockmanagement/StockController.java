package com.stock.stockmanagement;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.stock.stockmanagement.*;
import java.util.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import jakarta.transaction.Transactional;
@RestController
@RequestMapping("/")
public class StockController {
    @Autowired
    public StockRepository stockRepository;

    @Autowired
    public StockTransactionRepository stockTransactionRepository;

    @Autowired
    private StockService stockService;

    @Autowired
    private UserRepository userRepository;

    private User getUser(Long userId) {
        if (userId == null) throw new RuntimeException("Missing X-User-Id header");
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Value("${tesseract.datapath:C:/Program Files/Tesseract-OCR/tessdata}")
    private String tessDataPath;

    @PostMapping("/addProduct")
    public String addProduct(@RequestHeader(value="X-User-Id", required=false) Long userId, @RequestBody Stock product){
        User user = getUser(userId);
        Stock saved = stockService.addOrUpdateStock(user, product.pro, product.qty, product.bp, product.sp);
        if (product.type1 != null && !product.type1.isBlank()) {
            saved.type1 = product.type1;
        }
        if (product.lowStockAlert > 0) {
            saved.lowStockAlert = product.lowStockAlert;
        }
        stockRepository.save(saved);
        return "saved";
    }

    @GetMapping("/products")
    public List<Stock> getProducts(@RequestHeader(value="X-User-Id", required=false) Long userId){
        User user = getUser(userId);
        return stockRepository.findByUserId(user.id);
    }
    @PostMapping(value = "/addProductBulk", consumes = "text/plain")
    @Transactional
    public ResponseEntity<String> addBulk(@RequestHeader(value="X-User-Id", required=false) Long userId, @RequestBody String body) {
        try {
            User user = getUser(userId);
            if (body == null || body.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Empty input");
            }
            String[] lines = body.trim().split("\\r?\\n");
            int count = 0;
            StringBuilder errors = new StringBuilder();
            for (String line : lines) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("\\s+");
                if (parts.length < 2) {
                    errors.append("Skipped invalid line: ").append(line).append("\n");
                    continue;
                }
                String name = parts[0];
                int qty, bp = 0, sp = 0;
                try {
                    qty = Integer.parseInt(parts[1]);
                    if (parts.length >= 3) bp = Integer.parseInt(parts[2]);
                    if (parts.length >= 4) sp = Integer.parseInt(parts[3]);
                } catch (NumberFormatException nfe) {
                    errors.append("Skipped bad numbers: ").append(line).append("\n");
                    continue;
                }
                stockService.addOrUpdateStock(user, name, qty, bp, sp);
                count++;
            }
            String msg = count + " product(s) added successfully";
            if (errors.length() > 0) msg += "\n" + errors.toString();
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failure: " + e.getMessage());
        }
    }

    @PostMapping(value = "/sellProductBulk", consumes = "text/plain")
    @Transactional
    public ResponseEntity<String> sellBulk(@RequestHeader(value="X-User-Id", required=false) Long userId, @RequestBody String body) {
        try {
            User user = getUser(userId);
            if (body == null || body.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Empty input");
            }
            String[] lines = body.trim().split("\\r?\\n");
            int count = 0;
            StringBuilder errors = new StringBuilder();
            for (String line : lines) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String[] parts = line.split("\\s+");
                if (parts.length < 2) {
                    errors.append("Skipped invalid line: ").append(line).append("\n");
                    continue;
                }
                String name = parts[0];
                int qty;
                try {
                    qty = Integer.parseInt(parts[1]);
                } catch (NumberFormatException nfe) {
                    errors.append("Skipped bad numbers: ").append(line).append("\n");
                    continue;
                }
                
                String errorMsg = stockService.sellStock(user, name, qty);
                if (errorMsg != null) {
                    errors.append(errorMsg).append("\n");
                } else {
                    count++;
                }
            }
            String msg = count + " product(s) sold successfully";
            if (errors.length() > 0) msg += "\n" + errors.toString();
            return ResponseEntity.ok(msg);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failure: " + e.getMessage());
        }
    }
    @DeleteMapping("/sellpro/{id}")
    @Transactional
    public String delPro(@RequestHeader(value="X-User-Id", required=false) Long userId, @PathVariable Long id){
        User user = getUser(userId);
        Optional<Stock> b = stockRepository.findById(id);
        if(b.isPresent()){
            Stock stock = b.get();
            if (!stock.user.id.equals(user.id)) return "Unauthorized";
            if (stock.qty <= 0) return "Out of stock";
            stock.qty--;

            StockTransaction tx = new StockTransaction();
            tx.user = user;
            tx.pro = stock.pro;
            tx.type = "OUT";
            tx.qty = 1;
            tx.pricePerUnit = stock.sp;
            tx.note = "Sold 1 unit";
            tx.stock = stock;
            stockTransactionRepository.save(tx);

            stockRepository.save(stock);
            stockService.syncStockEmbedding(stock);
            return "SOLD";
        }
        else{
            return "Stock Does not exist";
        }
    }

    @GetMapping("/stats/balance")
    public Map<String, Object> getBalanceStats(@RequestHeader(value="X-User-Id", required=false) Long userId) {
        User user = getUser(userId);
        Map<String, Object> stats = new LinkedHashMap<>();

        int startingBalance = user.startingBalance;
        List<StockTransaction> allTx = stockTransactionRepository.findAllByUserIdOrderByTransactionDateDesc(user.id);

        int totalSpent = 0;
        int totalEarned = 0;

        for (StockTransaction tx : allTx) {
            if ("IN".equalsIgnoreCase(tx.type)) {
                totalSpent += tx.qty * tx.pricePerUnit;
            } else if ("OUT".equalsIgnoreCase(tx.type)) {
                totalEarned += tx.qty * tx.pricePerUnit;
            }
        }

        int currentBalance = startingBalance - totalSpent + totalEarned;

        stats.put("startingBalance", startingBalance);
        stats.put("totalSpent", totalSpent);
        stats.put("totalEarned", totalEarned);
        stats.put("currentBalance", currentBalance);
        stats.put("profit", totalEarned - totalSpent);

        return stats;
    }

    @PostMapping("/transaction")
    @Transactional
    public ResponseEntity<String> recordTransaction(@RequestHeader(value="X-User-Id", required=false) Long userId, @RequestBody StockTransaction tx) {
        User user = getUser(userId);
        Optional<Stock> stockOpt = stockRepository.findById(tx.stock != null ? tx.stock.id : null);
        if (stockOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Stock not found");
        }
        Stock stock = stockOpt.get();
        if (!stock.user.id.equals(user.id)) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        if ("IN".equalsIgnoreCase(tx.type)) {
            stock.qty += tx.qty;
        } else if ("OUT".equalsIgnoreCase(tx.type)) {
            if (stock.qty < tx.qty) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Not enough stock");
            }
            stock.qty -= tx.qty;
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid transaction type");
        }
        stockRepository.save(stock);
        stockService.syncStockEmbedding(stock);
        tx.user = user;
        tx.stock = stock;
        stockTransactionRepository.save(tx);
        return ResponseEntity.ok("Transaction recorded");
    }

    @GetMapping("/transactions")
    public List<StockTransaction> getAllTransactions(@RequestHeader(value="X-User-Id", required=false) Long userId) {
        User user = getUser(userId);
        return stockTransactionRepository.findAllByUserIdOrderByTransactionDateDesc(user.id);
    }

    @GetMapping("/transactions/{type}")
    public List<StockTransaction> getTransactionsByType(@RequestHeader(value="X-User-Id", required=false) Long userId, @PathVariable String type) {
        User user = getUser(userId);
        return stockTransactionRepository.findByUserIdAndTypeOrderByTransactionDateDesc(user.id, type.toUpperCase());
    }

    @GetMapping("/transactions/stock/{stockId}")
    public List<StockTransaction> getTransactionsByStock(@RequestHeader(value="X-User-Id", required=false) Long userId, @PathVariable Long stockId) {
        User user = getUser(userId);
        return stockTransactionRepository.findByUserIdAndStockId(user.id, stockId);
    }

    @PostMapping("/uploadStockImage")
    public ResponseEntity<Map<String, Object>> uploadStockImage(@RequestHeader(value="X-User-Id", required=false) Long userId, @RequestParam("file") MultipartFile file) {
        Map<String, Object> response = new LinkedHashMap<>();
        try {
            User user = getUser(userId);
        
            if (file.isEmpty()) {
                response.put("error", "No file uploaded");
                return ResponseEntity.badRequest().body(response);
            }

            String rawText = OcrUtil.extractText(file, tessDataPath);
            response.put("extractedText", rawText);

            List<OcrUtil.ParsedEntry> parsed = OcrUtil.parseStockText(rawText);
            response.put("parsedEntries", parsed);

            if (parsed.isEmpty()) {
                response.put("warning", "No valid product entries found in OCR text");
                return ResponseEntity.ok(response);
            }

            List<Map<String, Object>> results = new ArrayList<>();
            for (OcrUtil.ParsedEntry entry : parsed) {
                Stock stock = stockService.addOrUpdateStock(user, entry.name, entry.qty, entry.bp, entry.sp);
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("product", stock.pro);
                item.put("newQty", stock.qty);
                item.put("addedQty", entry.qty);
                item.put("bp", stock.bp);
                item.put("sp", stock.sp);
                results.add(item);
            }

            response.put("updatedStock", results);
            response.put("message", results.size() + " product(s) processed successfully");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("error", "OCR processing failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

}

