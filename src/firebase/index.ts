
'use client';

/**
 * @fileOverview Main entry point for Firebase services and hooks.
 * This barrel file exports initialization logic, providers, and custom hooks
 * for managing authentication and Firestore data.
 */

export * from './init';
export * from './provider';
export * from './client-provider';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
