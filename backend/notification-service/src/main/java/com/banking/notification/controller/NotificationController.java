
package com.banking.notification.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.banking.notification.entity.Notification;
import com.banking.notification.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<Notification> createNotification(
            @RequestBody Notification notification) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(service.createNotification(notification));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Notification>> getNotifications(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
            service.getNotifications(customerId));
    }

    @GetMapping("/customer/{customerId}/unread")
    public ResponseEntity<List<Notification>> getUnreadNotifications(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
            service.getUnreadNotifications(customerId));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markAsRead(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.markAsRead(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNotification(
            @PathVariable Long id) {

        service.deleteNotification(id);

        return ResponseEntity.ok(
            "Notification deleted successfully");
    }
}
