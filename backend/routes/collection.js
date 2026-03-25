import express from 'express';
import { 
    createCollection, 
    getCollections, 
    getCollection,
    updateCollection, 
    deleteCollection,
    addBookToCollection,
    removeBookFromCollection
} from '../controllers/collectionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// CRUD routes
router.route('/')
    .post(createCollection)
    .get(getCollections);

router.route('/:id')
    .get(getCollection)
    .put(updateCollection)
    .delete(deleteCollection);

// Book management in collections
router.route('/:collectionId/books')
    .post(addBookToCollection);

router.route('/:collectionId/books/:bookId')
    .delete(removeBookFromCollection);

export default router;
