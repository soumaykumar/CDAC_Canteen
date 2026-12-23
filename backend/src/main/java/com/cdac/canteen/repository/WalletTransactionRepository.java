package com.cdac.canteen.repository;

import com.cdac.canteen.entity.WalletTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WalletTransactionRepository extends JpaRepository<WalletTransaction, Long> {

    List<WalletTransaction> findByStudentIdOrderByCreatedAtDesc(Long studentDbId);
}
