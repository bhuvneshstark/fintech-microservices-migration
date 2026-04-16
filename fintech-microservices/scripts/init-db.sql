-- FineTech Microservices Database Initialization
-- Creates separate databases for each microservice

CREATE DATABASE fintech_auth;
CREATE DATABASE fintech_payment;
CREATE DATABASE fintech_user;

GRANT ALL PRIVILEGES ON DATABASE fintech_auth TO fintech_user;
GRANT ALL PRIVILEGES ON DATABASE fintech_payment TO fintech_user;
GRANT ALL PRIVILEGES ON DATABASE fintech_user TO fintech_user;
