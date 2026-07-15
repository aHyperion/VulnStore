// ============================================================
// MITIGACIÓN A05 — Inyección SQL
// Archivo de referencia para la rama 'mitigated'
// ============================================================
//
// CAMBIOS respecto a la versión vulnerable:
//
// 1. Se sustituye JdbcTemplate con concatenación de cadena por
//    JdbcTemplate con parámetros posicionales (?).
//    El driver JDBC garantiza que el valor se trata siempre como
//    dato, nunca como fragmento de SQL ejecutable.
//
// 2. El método getSearchSql() se elimina (era sólo para demo).
//
// 3. El tipo de retorno vuelve a List<Product> (usando JPA)
//    en lugar de List<Map<String,Object>> con SQL nativo.
// ============================================================

package com.vulnstore.service;

import com.vulnstore.model.Product;
import com.vulnstore.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final JdbcTemplate jdbcTemplate;

    // MITIGADO: parámetros posicionales — el input del usuario nunca
    // forma parte de la estructura SQL, sólo del valor a comparar.
    public List<Map<String, Object>> searchProducts(String query) {
        String sql = "SELECT * FROM products " +
                     "WHERE name ILIKE ? OR description ILIKE ?";
        String param = "%" + query + "%";
        return jdbcTemplate.queryForList(sql, param, param);
    }

    // Alternativa aún más segura: usar JPA con @Query parametrizada
    // (ver ProductRepository.searchByNameSafe)
    public List<Product> searchProductsJpa(String query) {
        return productRepository.searchByNameSafe(query);
    }
}
