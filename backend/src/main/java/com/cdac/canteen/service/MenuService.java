package com.cdac.canteen.service;

import com.cdac.canteen.dto.MenuItemRequest;
import com.cdac.canteen.entity.MenuItem;
import com.cdac.canteen.exception.ApiException;
import com.cdac.canteen.repository.MenuItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItem> getMenuItems(String category, String search, Boolean specialOnly, Boolean availableOnly) {
        List<MenuItem> items = menuItemRepository.findAllByOrderByIdAsc();

        return items.stream()
                .filter(item -> category == null || category.isBlank() || category.equalsIgnoreCase("All")
                        || item.getCategory().equalsIgnoreCase(category.trim()))
                .filter(item -> search == null || search.isBlank()
                        || item.getName().toLowerCase().contains(search.trim().toLowerCase())
                        || (item.getDescription() != null
                            && item.getDescription().toLowerCase().contains(search.trim().toLowerCase())))
                .filter(item -> specialOnly == null || !specialOnly || Boolean.TRUE.equals(item.getSpecial()))
                .filter(item -> availableOnly == null || !availableOnly || Boolean.TRUE.equals(item.getAvailable()))
                .collect(Collectors.toList());
    }

    public MenuItem getById(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Menu item not found."));
    }

    public MenuItem createItem(MenuItemRequest request) {
        MenuItem item = new MenuItem();
        item.setName(request.getName().trim());
        item.setCategory(request.getCategory().trim());
        item.setPrice(request.getPrice());
        item.setDescription(request.getDescription() != null ? request.getDescription().trim() : "");
        item.setImageKey(request.getImageKey() != null && !request.getImageKey().isBlank()
                ? request.getImageKey().trim()
                : "food");
        item.setAvailable(request.getAvailable() != null ? request.getAvailable() : true);
        item.setSpecial(request.getSpecial() != null ? request.getSpecial() : false);
        item.setSoldCount(0);

        return menuItemRepository.save(item);
    }

    public MenuItem updateItem(Long id, MenuItemRequest request) {
        MenuItem item = getById(id);
        item.setName(request.getName().trim());
        item.setCategory(request.getCategory().trim());
        item.setPrice(request.getPrice());
        if (request.getDescription() != null) {
            item.setDescription(request.getDescription().trim());
        }
        if (request.getImageKey() != null && !request.getImageKey().isBlank()) {
            item.setImageKey(request.getImageKey().trim());
        }
        if (request.getAvailable() != null) {
            item.setAvailable(request.getAvailable());
        }
        if (request.getSpecial() != null) {
            item.setSpecial(request.getSpecial());
        }
        return menuItemRepository.save(item);
    }

    public MenuItem toggleAvailability(Long id) {
        MenuItem item = getById(id);
        item.setAvailable(!Boolean.TRUE.equals(item.getAvailable()));
        return menuItemRepository.save(item);
    }

    public MenuItem toggleSpecial(Long id) {
        MenuItem item = getById(id);
        item.setSpecial(!Boolean.TRUE.equals(item.getSpecial()));
        return menuItemRepository.save(item);
    }

    public void deleteItem(Long id) {
        MenuItem item = getById(id);
        menuItemRepository.delete(item);
    }
}
