import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';

const router = Router();
const controller = new NotificationController();

router.get('/notifications', controller.getNotifications.bind(controller));
router.patch('/notifications', controller.markAsRead.bind(controller));
router.delete('/notifications', controller.deleteNotifications.bind(controller));

export default router;
