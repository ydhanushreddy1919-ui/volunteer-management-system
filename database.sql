CREATE DATABASE volunteer_db;
USE volunteer_db;

CREATE TABLE users (
    id       INT PRIMARY KEY AUTO_INCREMENT,
    name     VARCHAR(100),
    email    VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    role     VARCHAR(20) DEFAULT 'volunteer'
);

CREATE TABLE projects (
    id          INT PRIMARY KEY AUTO_INCREMENT,
    title       VARCHAR(200),
    description TEXT,
    location    VARCHAR(100),
    date        DATE,
    status      VARCHAR(20) DEFAULT 'open'
);

CREATE TABLE applications (
    id           INT PRIMARY KEY AUTO_INCREMENT,
    volunteer_id INT,
    project_id   INT,
    status       VARCHAR(20) DEFAULT 'pending'
);