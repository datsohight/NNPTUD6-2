const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const Product = require('../models/Product');

// GET /api/v1/categories - Get all categories (with optional name query)
router.get('/', async (req, res) => {
  try {
    const { name } = req.query;
    let query = { deletedAt: null };
    
    // Query by name if provided
    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }
    
    const categories = await Category.find(query).sort({ createdAt: -1 });
    res.json(categories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/v1/categories/:id - Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, deletedAt: null });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/v1/categories/slug/:slug - Get category by slug
router.get('/slug/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, deletedAt: null });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.json(category);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/v1/categories/:id/products - Get products by category ID
router.get('/:id/products', async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, deletedAt: null });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    const products = await Product.find({ category: req.params.id, deletedAt: null })
      .populate('category', 'name slug');
    
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/v1/categories - Create new category
router.post('/', async (req, res) => {
  try {
    const { name, slug, image } = req.body;
    
    // Check if slug already exists
    const existingCategory = await Category.findOne({ slug, deletedAt: null });
    if (existingCategory) {
      return res.status(400).json({ message: 'Category with this slug already exists' });
    }
    
    const category = new Category({
      name,
      slug,
      image
    });
    
    const savedCategory = await category.save();
    res.status(201).json(savedCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/v1/categories/:id - Update category
router.put('/:id', async (req, res) => {
  try {
    const { name, slug, image } = req.body;
    
    // Check if category exists
    const category = await Category.findOne({ _id: req.params.id, deletedAt: null });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Check if new slug already exists (excluding current category)
    if (slug && slug !== category.slug) {
      const existingCategory = await Category.findOne({ slug, deletedAt: null });
      if (existingCategory) {
        return res.status(400).json({ message: 'Category with this slug already exists' });
      }
    }
    
    // Update fields
    if (name) category.name = name;
    if (slug) category.slug = slug;
    if (image !== undefined) category.image = image;
    
    const updatedCategory = await category.save();
    res.json(updatedCategory);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/v1/categories/:id - Delete (soft delete) category
router.delete('/:id', async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, deletedAt: null });
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    await category.softDelete();
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

