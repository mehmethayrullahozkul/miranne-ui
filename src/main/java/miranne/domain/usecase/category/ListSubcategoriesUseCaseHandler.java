package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.category.Category;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ListSubcategoriesUseCaseHandler extends UseCaseHandler<List<Category>, ListSubcategoriesRequest> {

    private final CategoryService categoryService;

    @Override
    @Transactional(readOnly = true)
    public List<Category> handle(ListSubcategoriesRequest request) {
        return execute(request);
    }

    @Override
    protected List<Category> execute(ListSubcategoriesRequest request) {
        return categoryService.findByParentId(request.parentId());
    }
}
