package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import miranne.domain.model.category.Category;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.EmptyRequest;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ListMainCategoriesUseCaseHandler extends UseCaseHandler<List<Category>, EmptyRequest> {

    private final CategoryService categoryService;

    @Override
    @Transactional(readOnly = true)
    public List<Category> handle(EmptyRequest input) {
        return execute(input);
    }

    @Override
    protected List<Category> execute(EmptyRequest input) {
        return categoryService.findMainCategories();
    }
}
