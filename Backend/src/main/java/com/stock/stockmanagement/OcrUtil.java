package com.stock.stockmanagement;

import net.sourceforge.tess4j.Tesseract;
import net.sourceforge.tess4j.TesseractException;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.util.*;

public class OcrUtil {

    public static String extractText(MultipartFile file, String tessDataPath) throws IOException, TesseractException {
        BufferedImage image = ImageIO.read(file.getInputStream());
        if (image == null) {
            throw new IOException("Unable to read image from uploaded file");
        }

        Tesseract tesseract = new Tesseract();
        tesseract.setDatapath(tessDataPath);
        tesseract.setLanguage("eng");
        tesseract.setPageSegMode(6);

        return tesseract.doOCR(image);
    }

    public static class ParsedEntry {
        public String name;
        public int qty;
        public int bp;
        public int sp;

        public ParsedEntry(String name, int qty, int bp, int sp) {
            this.name = name;
            this.qty = qty;
            this.bp = bp;
            this.sp = sp;
        }
    }

    public static List<ParsedEntry> parseStockText(String text) {
        List<ParsedEntry> result = new ArrayList<>();
        Map<String, Integer> indexMap = new LinkedHashMap<>();

        if (text == null || text.isBlank()) {
            return result;
        }

        String[] lines = text.split("\\r?\\n");

        for (String line : lines) {
            String cleaned = line.replaceAll("[^a-zA-Z0-9 ]", "").trim();
            if (cleaned.isEmpty()) continue;

            String[] parts = cleaned.split("\\s+");
            if (parts.length < 2) continue;

            try {
                int numCount = 0;
                for (int i = parts.length - 1; i >= 1; i--) {
                    try {
                        Integer.parseInt(parts[i]);
                        numCount++;
                    } catch (NumberFormatException e) {
                        break;
                    }
                }

                if (numCount == 0) continue;

                int nameEndIndex = parts.length - numCount;
                int qty = 0, bp = 0, sp = 0;

                if (numCount >= 3) {
                    qty = Integer.parseInt(parts[nameEndIndex]);
                    bp = Integer.parseInt(parts[nameEndIndex + 1]);
                    sp = Integer.parseInt(parts[nameEndIndex + 2]);
                } else if (numCount == 2) {
                    qty = Integer.parseInt(parts[nameEndIndex]);
                    bp = Integer.parseInt(parts[nameEndIndex + 1]);
                } else {
                    qty = Integer.parseInt(parts[nameEndIndex]);
                }

                if (qty <= 0) continue;

                StringBuilder nameBuilder = new StringBuilder();
                for (int i = 0; i < nameEndIndex; i++) {
                    if (i > 0) nameBuilder.append(" ");
                    String word = parts[i].toLowerCase();
                    nameBuilder.append(Character.toUpperCase(word.charAt(0)));
                    if (word.length() > 1) nameBuilder.append(word.substring(1));
                }
                String name = nameBuilder.toString();
                if (name.isEmpty()) continue;

                if (indexMap.containsKey(name)) {
                    int idx = indexMap.get(name);
                    ParsedEntry existing = result.get(idx);
                    existing.qty += qty;
                    if (bp > 0) existing.bp = bp;
                    if (sp > 0) existing.sp = sp;
                } else {
                    indexMap.put(name, result.size());
                    result.add(new ParsedEntry(name, qty, bp, sp));
                }

            } catch (NumberFormatException e) {
            }
        }

        return result;
    }
}
