package com.vulnstore.repository;

import com.vulnstore.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByCategory(String category);

    // VULN A05: método no usado directamente; la vulnerabilidad real
    // está en ProductService.searchProducts() con JdbcTemplate concatenado.
    @Query(value = "SELECT * FROM products WHERE name ILIKE '%' || :name || '%' OR description ILIKE '%' || :name || '%'", nativeQuery = true)
    List<Product> searchByName(@Param("name") String name);

    // MITIGACIÓN (rama mitigated): JPA con parámetro vinculado — seguro contra SQLi.
    // Spring Data sustituye :name por un parámetro JDBC posicional antes de ejecutar.
    @Query("SELECT p FROM Product p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Product> searchByNameSafe(@Param("name") String name);
}
