package com.cdac.canteen.repository;

import com.cdac.canteen.entity.CanteenOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<CanteenOrder, Long> {

    List<CanteenOrder> findByStudentIdOrderByCreatedAtDesc(Long studentDbId);

    List<CanteenOrder> findAllByOrderByCreatedAtDesc();

    long countByStudentId(Long studentDbId);
}
