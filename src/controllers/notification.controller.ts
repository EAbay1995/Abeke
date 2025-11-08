import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { PaginationParams, PaginatedResponse, NotificationResponse } from '../types';

export class NotificationController {
  async getNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const unread = req.query.unread === 'true' ? true : req.query.unread === 'false' ? false : undefined;

      const skip = (page - 1) * limit;

      const where = {
        userId,
        ...(unread !== undefined && { isRead: !unread }),
      };

      const [notifications, total, unreadCount] = await Promise.all([
        prisma.notification.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.notification.count({ where }),
        prisma.notification.count({ where: { userId, isRead: false } }),
      ]);

      const response: PaginatedResponse<NotificationResponse> = {
        data: notifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          unreadCount,
        },
      };

      res.json(response);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const id = req.query.id as string | undefined;

      if (id) {
        const notification = await prisma.notification.findFirst({
          where: { id, userId },
        });

        if (!notification) {
          res.status(404).json({ error: 'Notification not found' });
          return;
        }

        const updated = await prisma.notification.update({
          where: { id },
          data: { isRead: true },
        });

        res.json({ message: 'Notification marked as read', data: updated });
      } else {
        const result = await prisma.notification.updateMany({
          where: { userId, isRead: false },
          data: { isRead: true },
        });

        res.json({ message: 'All notifications marked as read', count: result.count });
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteNotifications(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.headers['x-user-id'] as string;

      if (!userId) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const id = req.query.id as string | undefined;

      if (id) {
        const notification = await prisma.notification.findFirst({
          where: { id, userId },
        });

        if (!notification) {
          res.status(404).json({ error: 'Notification not found' });
          return;
        }

        await prisma.notification.delete({
          where: { id },
        });

        res.json({ message: 'Notification deleted' });
      } else {
        const result = await prisma.notification.deleteMany({
          where: { userId, isRead: true },
        });

        res.json({ message: 'All read notifications deleted', count: result.count });
      }
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
