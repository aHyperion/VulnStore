package com.vulnstore.controller;

import com.vulnstore.dto.OrderRequest;
import com.vulnstore.model.Order;
import com.vulnstore.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // VULN A01: IDOR — el userId viene en el parámetro de query, sin validar
    // que coincide con el usuario autenticado. Cualquier usuario autenticado
    // puede ver los pedidos de otro pasando su userId.
    @GetMapping
    public ResponseEntity<List<Order>> getOrders(@RequestParam Long userId) {
        return ResponseEntity.ok(orderService.getOrdersByUser(userId));
    }

    // VULN A01: IDOR — cualquier usuario autenticado puede acceder al pedido
    // de otro usuario pasando su orderId, sin verificación de propiedad
    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrder(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @PostMapping
    public ResponseEntity<Order> createOrder(
            @RequestBody OrderRequest request,
            Authentication auth) {
        return ResponseEntity.ok(orderService.createOrder(auth.getName(), request));
    }
}
