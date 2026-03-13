/**
 * Category Service - HTTP Request Functions
 * Base URL: /api/v1/categories
 */

const BASE_URL = '/api/v1/categories';

/**
 * Get all categories
 * @param {string} name - Optional: filter by category name
 * @returns {Promise<Array>} - Array of categories
 */
export async function getAllCategories(name = '') {
  try {
    let url = BASE_URL;
    
    // Add query parameter for name search
    if (name) {
      url += `?name=${encodeURIComponent(name)}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching all categories:', error);
    throw error;
  }
}

/**
 * Get category by ID
 * @param {string|number} id - Category ID
 * @returns {Promise<Object>} - Category object
 */
export async function getCategoryById(id) {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Category not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching category by ID:', error);
    throw error;
  }
}

/**
 * Get category by slug
 * @param {string} slug - Category slug
 * @returns {Promise<Object>} - Category object
 */
export async function getCategoryBySlug(slug) {
  try {
    const response = await fetch(`${BASE_URL}/slug/${slug}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Category not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching category by slug:', error);
    throw error;
  }
}

/**
 * Get all products by category ID
 * @param {string|number} categoryId - Category ID
 * @returns {Promise<Array>} - Array of products
 */
export async function getProductsByCategoryId(categoryId) {
  try {
    const response = await fetch(`${BASE_URL}/${categoryId}/products`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Category not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching products by category ID:', error);
    throw error;
  }
}

/**
 * Create new category
 * @param {Object} categoryData - Category data object
 * @param {string} categoryData.name - Category name (required)
 * @param {string} categoryData.slug - Category slug (required)
 * @param {string} categoryData.image - Category image URL (optional)
 * @returns {Promise<Object>} - Created category object
 */
export async function createCategory(categoryData) {
  try {
    const response = await fetch(BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(categoryData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
}

/**
 * Update category
 * @param {string|number} id - Category ID
 * @param {Object} categoryData - Category data to update
 * @param {string} categoryData.name - Category name (optional)
 * @param {string} categoryData.slug - Category slug (optional)
 * @param {string} categoryData.image - Category image URL (optional)
 * @returns {Promise<Object>} - Updated category object
 */
export async function updateCategory(id, categoryData) {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(categoryData)
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
}

/**
 * Delete category (soft delete)
 * @param {string|number} id - Category ID
 * @returns {Promise<Object>} - Success message
 */
export async function deleteCategory(id) {
  try {
    const response = await fetch(`${BASE_URL}/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('Category not found');
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
}

export default {
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
  getProductsByCategoryId,
  createCategory,
  updateCategory,
  deleteCategory
};

