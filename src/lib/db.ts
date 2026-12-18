import * as sqliteDb from "./db-sqlite";
import * as pgDb from "./db-pg";

const usePostgres = () => Boolean(process.env.DATABASE_URL?.trim());

export async function listProducts(opts?: Parameters<typeof sqliteDb.listProducts>[0]) {
  return usePostgres() ? pgDb.listProducts(opts) : sqliteDb.listProducts(opts);
}

export async function getProductByIdOrSlug(idOrSlug: string) {
  return usePostgres()
    ? pgDb.getProductByIdOrSlug(idOrSlug)
    : sqliteDb.getProductByIdOrSlug(idOrSlug);
}

export async function createProduct(input: Parameters<typeof sqliteDb.createProduct>[0]) {
  return usePostgres() ? pgDb.createProduct(input) : sqliteDb.createProduct(input);
}

export async function updateProduct(
  id: string,
  patch: Parameters<typeof sqliteDb.updateProduct>[1]
) {
  return usePostgres() ? pgDb.updateProduct(id, patch) : sqliteDb.updateProduct(id, patch);
}

export async function deleteProduct(id: string) {
  return usePostgres() ? pgDb.deleteProduct(id) : sqliteDb.deleteProduct(id);
}

export async function listReviews(productId?: string) {
  return usePostgres() ? pgDb.listReviews(productId) : sqliteDb.listReviews(productId);
}

export async function createReview(input: Parameters<typeof sqliteDb.createReview>[0]) {
  return usePostgres() ? pgDb.createReview(input) : sqliteDb.createReview(input);
}

export async function deleteReview(id: string) {
  return usePostgres() ? pgDb.deleteReview(id) : sqliteDb.deleteReview(id);
}

export async function listPromoCodes() {
  return usePostgres() ? pgDb.listPromoCodes() : sqliteDb.listPromoCodes();
}

export async function evaluatePromoCode(rawCode: string, subtotalCents: number) {
  return usePostgres()
    ? pgDb.evaluatePromoCode(rawCode, subtotalCents)
    : sqliteDb.evaluatePromoCode(rawCode, subtotalCents);
}

export async function createPromoCode(input: Parameters<typeof sqliteDb.createPromoCode>[0]) {
  return usePostgres() ? pgDb.createPromoCode(input) : sqliteDb.createPromoCode(input);
}

export async function togglePromoCode(id: string, active: boolean) {
  return usePostgres() ? pgDb.togglePromoCode(id, active) : sqliteDb.togglePromoCode(id, active);
}

export async function deletePromoCode(id: string) {
  return usePostgres() ? pgDb.deletePromoCode(id) : sqliteDb.deletePromoCode(id);
}

export async function getStoreSettings() {
  return usePostgres() ? pgDb.getStoreSettings() : sqliteDb.getStoreSettings();
}

export async function updateStoreSettings(
  patch: Parameters<typeof sqliteDb.updateStoreSettings>[0]
) {
  return usePostgres() ? pgDb.updateStoreSettings(patch) : sqliteDb.updateStoreSettings(patch);
}

export async function listOrders() {
  return usePostgres() ? pgDb.listOrders() : sqliteDb.listOrders();
}

export async function getOrderByIdOrNumber(idOrNumber: string) {
  return usePostgres()
    ? pgDb.getOrderByIdOrNumber(idOrNumber)
    : sqliteDb.getOrderByIdOrNumber(idOrNumber);
}

export async function lookupOrder(orderNumber: string, email?: string) {
  return usePostgres()
    ? pgDb.lookupOrder(orderNumber, email)
    : sqliteDb.lookupOrder(orderNumber, email);
}

export async function createOrder(input: Parameters<typeof sqliteDb.createOrder>[0]) {
  return usePostgres() ? pgDb.createOrder(input) : sqliteDb.createOrder(input);
}

export async function updateOrderStatus(
  id: string,
  status: Parameters<typeof sqliteDb.updateOrderStatus>[1]
) {
  return usePostgres()
    ? pgDb.updateOrderStatus(id, status)
    : sqliteDb.updateOrderStatus(id, status);
}

export async function listSubscribers() {
  return usePostgres() ? pgDb.listSubscribers() : sqliteDb.listSubscribers();
}

export async function addSubscriber(email: string) {
  return usePostgres() ? pgDb.addSubscriber(email) : sqliteDb.addSubscriber(email);
}

export async function getStoreMetrics() {
  return usePostgres() ? pgDb.getStoreMetrics() : sqliteDb.getStoreMetrics();
}
