-- ================================================================
-- Campus Crave - CDAC Canteen Management System (MySQL Schema)
-- Note: Spring Boot JPA automatically creates & updates these tables
-- via spring.jpa.hibernate.ddl-auto=update. This file is provided
-- as reference documentation for project reports and manual setup.
-- ================================================================

CREATE DATABASE IF NOT EXISTS campus_crave;
USE campus_crave;

CREATE TABLE IF NOT EXISTS students (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(30) NOT NULL UNIQUE,
    category VARCHAR(50) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(15) NOT NULL,
    password VARCHAR(255) NOT NULL,
    wallet_balance DOUBLE NOT NULL DEFAULT 0.0,
    auth_token VARCHAR(100) NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS admins (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    employee_id VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    auth_token VARCHAR(100) NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS menu_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DOUBLE NOT NULL,
    description VARCHAR(500) NULL,
    image_key VARCHAR(500) NULL,
    available BOOLEAN NOT NULL DEFAULT TRUE,
    special BOOLEAN NOT NULL DEFAULT FALSE,
    sold_count INT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_code VARCHAR(30) NOT NULL UNIQUE,
    student_id BIGINT NOT NULL,
    total_items INT NOT NULL,
    total_amount DOUBLE NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    payment_status VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(60) NOT NULL,
    order_status VARCHAR(30) NOT NULL,
    notes VARCHAR(250) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_orders_student FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    menu_item_id BIGINT NULL,
    item_name VARCHAR(120) NOT NULL,
    item_category VARCHAR(50) NULL,
    unit_price DOUBLE NOT NULL,
    quantity INT NOT NULL,
    subtotal DOUBLE NOT NULL,
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    type VARCHAR(20) NOT NULL,
    amount DOUBLE NOT NULL,
    description VARCHAR(250) NOT NULL,
    balance_after DOUBLE NOT NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_wallet_tx_student FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS feedbacks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    rating INT NOT NULL,
    category VARCHAR(60) NOT NULL,
    comment VARCHAR(1000) NOT NULL,
    admin_reply VARCHAR(1000) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_feedback_student FOREIGN KEY (student_id) REFERENCES students(id)
);
