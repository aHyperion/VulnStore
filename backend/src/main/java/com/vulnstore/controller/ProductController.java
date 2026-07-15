package com.vulnstore.controller;

import com.vulnstore.model.Product;
import com.vulnstore.model.Review;
import com.vulnstore.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ResponseEntity<List<Product>> getAll() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    // VULN A05: el parámetro 'q' se pasa directamente a una query SQL concatenada.
    // La respuesta incluye también la SQL generada para facilitar la demostración.
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> search(@RequestParam String q) {
        List<Map<String, Object>> results = productService.searchProducts(q);
        String generatedSql = productService.getSearchSql(q);
        return ResponseEntity.ok(Map.of(
                "query", q,
                "sql", generatedSql,      // expone la SQL construida — ayuda a ver el fallo
                "results", results,
                "count", results.size()
        ));
    }

    @GetMapping("/{id}/reviews")
    public ResponseEntity<List<Review>> getReviews(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getReviews(id));
    }

    // VULN A05: el content de la review no se sanitiza (XSS almacenado)
    @PostMapping("/{id}/reviews")
    public ResponseEntity<Review> addReview(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        String content = (String) body.get("content");
        Integer rating = (Integer) body.get("rating");
        return ResponseEntity.ok(productService.addReview(id, auth.getName(), content, rating));
    }
}
