# Category API Documentation

## Base URL
```
/api/v1/categories
```

## Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/categories` | Get all categories (with optional name query) |
| GET | `/api/v1/categories/:id` | Get category by ID |
| GET | `/api/v1/categories/slug/:slug` | Get category by slug |
| GET | `/api/v1/categories/:id/products` | Get all products by category ID |
| POST | `/api/v1/categories` | Create new category |
| PUT | `/api/v1/categories/:id` | Update category |
| DELETE | `/api/v1/categories/:id` | Delete (soft delete) category |

---

## 1. Get All Categories
**GET** `/api/v1/categories`

### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | No | Filter categories by name (case-insensitive, partial match) |

### Example Request
```javascript
// Get all categories
fetch('/api/v1/categories')
  .then(res => res.json())
  .then(data => console.log(data));

// Search by name
fetch('/api/v1/categories?name=clothes')
  .then(res => res.json())
  .then(data => console.log(data));
```

### Example Response
```json
[
  {
    "id": 7,
    "name": "Clothes",
    "slug": "clothes",
    "image": "https://i.imgur.com/QkIa5tT.jpeg",
    "creationAt": "2026-02-05T16:51:34.000Z",
    "updatedAt": "2026-02-05T16:51:34.000Z"
  },
  {
    "id": 8,
    "name": "Electronics",
    "slug": "electronics",
    "image": "https://i.imgur.com/ZANVnHE.jpeg",
    "creationAt": "2026-02-05T16:51:35.000Z",
    "updatedAt": "2026-02-05T16:51:35.000Z"
  }
]
```

---

## 2. Get Category By ID
**GET** `/api/v1/categories/:id`

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string/number | Yes | Category ID |

### Example Request
```javascript
fetch('/api/v1/categories/7')
  .then(res => res.json())
  .then(data => console.log(data));
```

### Example Response
```json
{
  "id": 7,
  "name": "Clothes",
  "slug": "clothes",
  "image": "https://i.imgur.com/QkIa5tT.jpeg",
  "creationAt": "2026-02-05T16:51:34.000Z",
  "updatedAt": "2026-02-05T16:51:34.000Z"
}
```

---

## 3. Get Category By Slug
**GET** `/api/v1/categories/slug/:slug`

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| slug | string | Yes | Category slug |

### Example Request
```javascript
fetch('/api/v1/categories/slug/electronics')
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## 4. Get Products By Category ID
**GET** `/api/v1/categories/:id/products`

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string/number | Yes | Category ID |

### Example Request
```javascript
fetch('/api/v1/categories/7/products')
  .then(res => res.json())
  .then(data => console.log(data));
```

### Example Response
```json
[
  {
    "id": 1,
    "name": "Product 1",
    "slug": "product-1",
    "image": "https://example.com/product1.jpg",
    "price": 29.99,
    "category": {
      "name": "Clothes",
      "slug": "clothes"
    },
    "creationAt": "2026-02-05T16:51:34.000Z",
    "updatedAt": "2026-02-05T16:51:34.000Z"
  }
]
```

---

## 5. Create Category
**POST** `/api/v1/categories`

### Request Body
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | Yes | Category name |
| slug | string | Yes | Category slug (unique) |
| image | string | No | Category image URL |

### Example Request
```javascript
fetch('/api/v1/categories', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'New Category',
    slug: 'new-category',
    image: 'https://example.com/image.jpg'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

### Example Response
```json
{
  "id": 19,
  "name": "New Category",
  "slug": "new-category",
  "image": "https://example.com/image.jpg",
  "creationAt": "2026-02-06T10:00:00.000Z",
  "updatedAt": "2026-02-06T10:00:00.000Z"
}
```

---

## 6. Update Category
**PUT** `/api/v1/categories/:id`

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string/number | Yes | Category ID |

### Request Body
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| name | string | No | Category name |
| slug | string | No | Category slug (unique) |
| image | string | No | Category image URL |

### Example Request
```javascript
fetch('/api/v1/categories/19', {
  method: 'PUT',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Updated Category Name',
    image: 'https://example.com/new-image.jpg'
  })
})
  .then(res => res.json())
  .then(data => console.log(data));
```

---

## 7. Delete Category
**DELETE** `/api/v1/categories/:id`

> Note: This is a soft delete - the category is not permanently deleted but marked as deleted.

### Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| id | string/number | Yes | Category ID |

### Example Request
```javascript
fetch('/api/v1/categories/19', {
  method: 'DELETE'
})
  .then(res => res.json())
  .then(data => console.log(data));
```

### Example Response
```json
{
  "message": "Category deleted successfully"
}
```

---

## Using the Category Service (JavaScript Module)

### Import Functions
```javascript
import { 
  getAllCategories, 
  getCategoryById, 
  getCategoryBySlug,
  getProductsByCategoryId,
  createCategory, 
  updateCategory, 
  deleteCategory 
} from './services/categoryService.js';
```

### Examples

```javascript
// Get all categories with name search
const categories = await getAllCategories('clothes');

// Get category by ID
const category = await getCategoryById(7);

// Get category by slug
const category = await getCategoryBySlug('electronics');

// Get products by category ID
const products = await getProductsByCategoryId(7);

// Create new category
const newCategory = await createCategory({
  name: 'Books',
  slug: 'books',
  image: 'https://example.com/books.jpg'
});

// Update category
const updated = await updateCategory(19, {
  name: 'Updated Name'
});

// Delete category
const result = await deleteCategory(19);
```

---

## Demo Application

Open the demo HTML file to test all API endpoints visually:
```
/examples/category-demo.html
```

This demo provides a user-friendly interface to:
- Search and view all categories
- View category details by ID or slug
- View products by category
- Create new categories
- Update existing categories
- Delete categories

