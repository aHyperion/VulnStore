package com.vulnstore.controller;

import com.vulnstore.model.Order;
import com.vulnstore.model.Product;
import com.vulnstore.model.User;
import com.vulnstore.repository.UserRepository;
import com.vulnstore.service.OrderService;
import com.vulnstore.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final ProductService productService;
    private final OrderService orderService;
    private final UserRepository userRepository;

    // Gestión de productos
    @GetMapping("/products")
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @PostMapping("/products")
    public ResponseEntity<Product> createProduct(@RequestBody Product product) {
        return ResponseEntity.ok(productService.save(product));
    }

    @PutMapping("/products/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product) {
        product.setId(id);
        return ResponseEntity.ok(productService.save(product));
    }

    @DeleteMapping("/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Gestión de pedidos
    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    // Gestión de usuarios
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // VULN A05: Inyección de comandos — el parámetro 'filter' se pasa directamente
    // al shell sin sanitización. Permite ejecución de comandos arbitrarios.
    @GetMapping("/logs")
    public ResponseEntity<Map<String, String>> getLogs(@RequestParam(required = false) String filter) {
        try {
            String command;
            if (filter != null && !filter.isEmpty()) {
                // VULN: concatenación directa del input en un comando de shell
                command = "grep " + filter + " logs/vulnstore.log";
            } else {
                command = "tail -n 100 logs/vulnstore.log";
            }

            Process process = Runtime.getRuntime().exec(new String[]{"sh", "-c", command});
            String output = new BufferedReader(new InputStreamReader(process.getInputStream()))
                    .lines().collect(Collectors.joining("\n"));

            return ResponseEntity.ok(Map.of("logs", output, "command", command));
        } catch (Exception e) {
            // VULN A10: stack trace expuesto en la respuesta
            return ResponseEntity.ok(Map.of("error", e.getMessage(), "trace", e.toString()));
        }
    }
}
