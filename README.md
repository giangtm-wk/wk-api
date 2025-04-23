# WK-API

## Description
src/
├── app.module.ts
├── main.ts
├── database/
│   └── database.module.ts
├── common/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   └── pipes/
├── modules/
│   └── users/
│       ├── users.controller.ts
│       ├── users.service.ts
│       ├── users.module.ts
│       └── dto/
│       └── entities/
├── shared/ (for common modules)
.env

## Project setup
### Prerequisites
```bash
$ nvm use 20
```

## Project development
### Config environment variables
```bash
$ npm install @nestjs/config
```

### Config PostgreSQL
```bash
$ npm install @nestjs/typeorm typeorm pg
$ nest g module database
```

### User feature
```bash
$ nest g resource modules/users
$ npm install class-validator class-transformer bcrypt
$ npm install -D @types/bcrypt
```

### Auth feature
```bash
$ nest g resource modules/auth
$ npm install @nestjs/jwt @nestjs/passport passport passport-jwt
$ npm install -D @types/passport-jwt
$ cd src/modules/auth/decorators
$ nest g decorator auth --flat
```


## Compile and run the project
```bash
# development
$ npm run start

# watch mode
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Run tests
```bash
# unit tests
$ npm run test

# e2e tests
$ npm run test:e2e

# test coverage
$ npm run test:cov
```

## Deployment
```bash
$ npm run build
```
