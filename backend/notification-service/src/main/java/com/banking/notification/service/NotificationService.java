
package com.banking.notification.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.banking.notification.entity.Notification;
import com.banking.notification.repository.NotificationRepository;

@Service
public class NotificationService {

    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public Notification createNotification(Notification notification) {

        notification.setRead(false);

        return repository.save(notification);
    }

    public List<Notification> getNotifications(Long customerId) {

        return repository.findByCustomerIdOrderByCreatedAtDesc(
            customerId
        );
    }

    public List<Notification> getUnreadNotifications(Long customerId) {

        return repository.findByCustomerIdAndIsReadFalseOrderByCreatedAtDesc(
            customerId
        );
    }

    public Notification markAsRead(Long id) {

        Notification notification = repository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("Notification not found"));

        notification.setRead(true);

        return repository.save(notification);
    }

    public void deleteNotification(Long id) {

        Notification notification = repository.findById(id)
            .orElseThrow(() ->
                new RuntimeException("Notification not found"));

        repository.delete(notification);
    }
}
