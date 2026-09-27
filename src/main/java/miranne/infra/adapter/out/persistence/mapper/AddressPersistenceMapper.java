package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.user.Address;
import miranne.infra.adapter.out.persistence.entity.AddressEntity;
import org.mapstruct.Mapper;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface AddressPersistenceMapper {

    default Address toDomain(AddressEntity entity) {
        if (entity == null) return null;
        return new Address(
                entity.getId(), entity.getTitle(), entity.getFullName(), entity.getPhone(),
                entity.getCity(), entity.getDistrict(), entity.getNeighborhood(),
                entity.getAddressLine(), entity.getPostalCode(), entity.isDefault()
        );
    }

    default AddressEntity toEntity(Address domain) {
        if (domain == null) return null;
        return AddressEntity.builder()
                .id(domain.getId())
                .title(domain.getTitle())
                .fullName(domain.getFullName())
                .phone(domain.getPhone())
                .city(domain.getCity())
                .district(domain.getDistrict())
                .neighborhood(domain.getNeighborhood())
                .addressLine(domain.getAddressLine())
                .postalCode(domain.getPostalCode())
                .isDefault(domain.isDefault())
                .build();
    }

    default List<Address> toDomainList(List<AddressEntity> entities) {
        if (entities == null) return null;
        return entities.stream().map(this::toDomain).collect(Collectors.toList());
    }
}
