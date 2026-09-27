package miranne.domain.usecase.category;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import miranne.domain.model.category.Category;
import miranne.domain.service.CategoryService;
import miranne.domain.usecase.UseCaseHandler;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class GetCategoryByIdUseCaseHandler extends UseCaseHandler<Category, GetCategoryByIdRequest> {

    private final CategoryService categoryService;

    @Override
    @Transactional(readOnly = true)
    public Category handle(GetCategoryByIdRequest request) {
        return execute(request);
    }

    @Override
    protected Category execute(GetCategoryByIdRequest request) {
        return categoryService.findById(request.categoryId());
    }
}
