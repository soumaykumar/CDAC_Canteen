package com.cdac.canteen.controller;

import com.cdac.canteen.entity.MenuItem;
import com.cdac.canteen.service.MenuService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping
    public ResponseEntity<List<MenuItem>> getMenu(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean special,
            @RequestParam(required = false) Boolean availableOnly) {
        return ResponseEntity.ok(menuService.getMenuItems(category, search, special, availableOnly));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MenuItem> getMenuItem(@PathVariable Long id) {
        return ResponseEntity.ok(menuService.getById(id));
    }
}
