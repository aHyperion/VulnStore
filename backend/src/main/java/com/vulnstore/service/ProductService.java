package com.vulnstore.service;

import com.vulnstore.model.Product;
import com.vulnstore.model.Review;
import com.vulnstore.model.User;
import com.vulnstore.repository.ProductRepository;
import com.vulnstore.repository.ReviewRepository;
import com.vulnstore.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final JdbcTemplate jdbcTemplate;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado"));
    }

    // VULN A05: SQLi — búsqueda con concatenación directa del input en SQL nativo
    // La consulta resultante se devuelve también en la respuesta para facilitar
    // la demostración del fallo (error-based SQLi).
    //
    // Ejemplos de explotación:
    //   Bypass:     ' OR '1'='1
    //   UNION:      ' UNION SELECT id,username,email,password,role,NULL,NULL FROM users--
    //   Error-based ya visible porque server.error.include-message=always
    public List<Map<String, Object>> searchProducts(String query) {
        String sql = "SELECT * FROM products " +
                     "WHERE name ILIKE '%" + query + "%' " +
                     "OR description ILIKE '%" + query + "%'";
        return jdbcTemplate.queryForList(sql);
    }

    // Devuelve la query SQL tal como se construye — útil para la demostración
    public String getSearchSql(String query) {
        return "SELECT * FROM products " +
               "WHERE name ILIKE '%" + query + "%' " +
               "OR description ILIKE '%" + query + "%'";
    }

    public List<Review> getReviews(Long productId) {
        return reviewRepository.findByProductId(productId);
    }

    // VULN A05: XSS almacenado — el content de la review se guarda sin sanitizar
    public Review addReview(Long productId, String username, String content, Integer rating) {
        Product product = getById(productId);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado"));

        Review review = new Review();
        review.setProduct(product);
        review.setUser(user);
        // El contenido se guarda tal cual, sin sanitización
        review.setContent(content);
        review.setRating(rating);
        return reviewRepository.save(review);
    }

    public Product save(Product product) {
        return productRepository.save(product);
    }

    public void delete(Long id) {
        productRepository.deleteById(id);
    }
}
