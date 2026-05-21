import { sql } from '@/lib/database'
import type {
  Customer,
  CreateCustomerInput,
  UpdateCustomerInput,
} from '@/types/database'

// Busca todos os clientes (GetAll)
export async function getAllCustomers(): Promise<Customer[]> {
  const rows = await sql`
    SELECT *
    FROM customers
    ORDER BY name ASC
  `
  return rows as Customer[]
}

// Busca um cliente por ID (GetById)
export async function getCustomerById(
  id: string
): Promise<Customer | null> {
  const rows = await sql`
    SELECT *
    FROM customers
    WHERE id = ${id}
    LIMIT 1
  `
  return (rows[0] as Customer | undefined) ?? null
}

export async function getCustomerByPhone(
  phone: string
): Promise<Customer | null> {
  const rows = await sql`
    SELECT *
    FROM customers
    WHERE phone = ${phone}
    LIMIT 1
  `
  return (rows[0] as Customer | undefined) ?? null
}

// Cria um novo cliente (Create)
export async function createCustomer(
  input: CreateCustomerInput
): Promise<Customer> {
  const rows = await sql`
    INSERT INTO customers (
      name,
      phone,
      cpf
    ) VALUES (
      ${input.name},
      ${input.phone ?? null},
      ${input.cpf   ?? null}
    )
    RETURNING *
  `
  return rows[0] as Customer
}

// Atualiza um cliente existente (Update)
export async function updateCustomer(
  id:    string,
  input: UpdateCustomerInput
): Promise<Customer | null> {
  const rows = await sql`
    UPDATE customers
    SET
      name       = COALESCE(${input.name  ?? null}, name),
      phone      = COALESCE(${input.phone ?? null}, phone),
      cpf        = COALESCE(${input.cpf   ?? null}, cpf),
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `
  return (rows[0] as Customer | undefined) ?? null
}
