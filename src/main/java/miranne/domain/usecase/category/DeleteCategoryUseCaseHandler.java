package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.exception.ErrorResponse;
import miranne.domain.exception.MiranneException;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeleteCategoryUseCaseHandler extends UseCaseHandler<Void, DeleteCategoryRequest> {

    private final CategoryService categoryService;

    @Override
    protected Void execute(DeleteCategoryRequest request) {
        if (categoryService.hasSubcategories(request.categoryId())) {
            throw new MiranneException(ErrorResponse.CATEGORY_HAS_SUBCATEGORIES);
        }
        if (categoryService.hasProducts(request.categoryId())) {
            throw new MiranneException(ErrorResponse.CATEGORY_HAS_PRODUCTS);
        }
        categoryService.deleteById(request.categoryId());
        return null;
    }
}
