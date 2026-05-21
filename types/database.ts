// ENUMS

export type UserRole =
  | 'admin'
  | 'gerente'
  | 'garcom'
  | 'motoboy'
  | 'cozinheiro'

export type ItemStatus =
  | 'pendente'
  | 'em_preparo'
  | 'pronto'
  | 'cancelado'

// CATEGORY

export interface Category {
  id:          string
  name:        string
  description: string | null
  sort_order:  number
  is_active:   boolean
  created_at:  Date
  updated_at:  Date
  deleted_at:  Date | null
}

// ResponseDto
export interface CategoryPublic {
  id:          string
  name:        string
  description: string | null
  sort_order:  number
}

// CreateDto
export interface CreateCategoryInput {
  name:        string
  description?: string
  sort_order?: number
}

// UpdateDto
export interface UpdateCategoryInput {
  name?:        string
  description?: string
  sort_order?:  number
  is_active?:   boolean
}

// PRODUCT

export interface Product {
  id:          string
  category_id: string
  name:        string
  description: string | null
  price:       number
  image_url:   string | null
  sort_order:  number
  is_active:   boolean
  created_at:  Date
  updated_at:  Date
  deleted_at:  Date | null
}

// Produto com o nome da categoria embutido
export interface ProductWithCategory extends Product {
  category_name: string
}

// ResponseDto
export interface ProductPublic {
  id:            string
  category_id:   string
  category_name: string
  name:          string
  description:   string | null
  price:         number
  image_url:     string | null
  sort_order:    number
}

// CreateDto
export interface CreateProductInput {
  category_id:  string
  name:         string
  description?: string
  price:        number
  image_url?:   string
  sort_order?:  number
}

// UpdateDto
export interface UpdateProductInput {
  category_id?:  string
  name?:         string
  description?:  string
  price?:        number
  image_url?:    string
  sort_order?:   number
  is_active?:    boolean
}

// Cardápio agrupado por categoria
// ResponseDto
export interface MenuCategory extends CategoryPublic {
  products: ProductPublic[]
}