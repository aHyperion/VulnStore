-- VulnStore - Script de inicialización de base de datos
-- Versión vulnerable (rama: vulnerable)

CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    -- VULN A04: contraseña almacenada en MD5 (débil) en lugar de bcrypt
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(100),
    stock INT DEFAULT 0,
    image_url VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    total DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    product_id BIGINT REFERENCES products(id),
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS reviews (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    user_id BIGINT REFERENCES users(id),
    -- VULN A05: el contenido no se sanitiza (permite XSS almacenado)
    content TEXT NOT NULL,
    rating INT CHECK (rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Datos de prueba
-- VULN A04: contraseñas en MD5 (admin123 y user123)
INSERT INTO users (username, email, password, role) VALUES
    ('admin', 'admin@vulnstore.local', '0192023a7bbd73250516f069df18b500', 'ADMIN'),
    ('alice',  'alice@vulnstore.local', '1e6d5f9b3ae5d9f9d3d3b3d3b3d3b3d3', 'USER'),
    ('bob',    'bob@vulnstore.local',   'c4ca4238a0b923820dcc509a6f75849b', 'USER')
ON CONFLICT DO NOTHING;

INSERT INTO products (name, description, price, category, stock, image_url) VALUES
    ('Laptop Pro 15', 'Portátil de alto rendimiento con Intel i7 y 16GB RAM', 1299.99, 'Electrónica', 15, '/images/laptop.jpg'),
    ('Teclado Mecánico RGB', 'Teclado mecánico con switches Cherry MX Blue', 89.99, 'Periféricos', 42, '/images/keyboard.jpg'),
    ('Monitor 4K 27"', 'Monitor UltraHD con panel IPS y 144Hz', 449.99, 'Electrónica', 8, '/images/monitor.jpg'),
    ('Ratón Inalámbrico', 'Ratón ergonómico con 6 meses de batería', 34.99, 'Periféricos', 60, '/images/mouse.jpg'),
    ('Auriculares Noise Cancelling', 'Auriculares inalámbricos con cancelación activa de ruido', 199.99, 'Audio', 25, '/images/headphones.jpg'),
    ('SSD 1TB NVMe', 'Unidad de estado sólido PCIe Gen4 con 7000MB/s lectura', 119.99, 'Almacenamiento', 33, '/images/ssd.jpg')
ON CONFLICT DO NOTHING;

-- Pedidos de prueba para demostrar IDOR
INSERT INTO orders (user_id, total, status) VALUES
    (2, 1389.98, 'COMPLETED'),
    (2, 89.99,   'PENDING'),
    (3, 449.99,  'SHIPPED'),
    (3, 154.98,  'COMPLETED'),
    (2, 199.99,  'PENDING')
ON CONFLICT DO NOTHING;

INSERT INTO order_items (order_id, product_id, quantity, price) VALUES
    (1, 1, 1, 1299.99),
    (1, 4, 1, 89.99),
    (2, 2, 1, 89.99),
    (3, 3, 1, 449.99),
    (4, 4, 1, 34.99),
    (4, 6, 1, 119.99),
    (5, 5, 1, 199.99)
ON CONFLICT DO NOTHING;
