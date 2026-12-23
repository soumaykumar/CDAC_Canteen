package com.cdac.canteen.repository;

import com.cdac.canteen.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {

    List<MenuItem> findAllByOrderByIdAsc();

    List<MenuItem> findByAvailableTrueOrderByIdAsc();

    List<MenuItem> findBySpecialTrueAndAvailableTrueOrderBySoldCountDesc();

    List<MenuItem> findAllByOrderBySoldCountDesc();
}
