"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: ['**/src/**/*.test.ts', '**/src/**/*.spec.ts'],
    moduleFileExtensions: ['ts', 'tsx', 'js', 'json'],
    resetMocks: true,
};
exports.default = config;
