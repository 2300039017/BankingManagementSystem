
package com.banking.notification.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.notification.entity.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    List<Notification> findByCustomerIdOrderByCreatedAtDesc(
        Long customerId
    );

    List<Notification> findByCustomerIdAndIsReadFalseOrderByCreatedAtDesc(
        Long customerId
    );
}
