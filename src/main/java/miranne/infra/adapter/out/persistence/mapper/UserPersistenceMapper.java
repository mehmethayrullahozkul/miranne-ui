package miranne.infra.adapter.out.persistence.mapper;

import miranne.domain.model.user.Email;
import miranne.domain.model.user.PhoneNumber;
import miranne.domain.model.user.User;
import miranne.infra.adapter.out.persistence.entity.AddressEntity;
import miranne.infra.adapter.out.persistence.entity.UserEntity;
import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;

@Mapper(componentModel = "spring", uses = AddressPersistenceMapper.class)
public interface UserPersistenceMapper {

    @Mapping(source = "email", target = "email", qualifiedByName = "toEmail")
    @Mapping(source = "phone", target = "phone", qualifiedByName = "toPhoneNumber")
    User toDomain(UserEntity entity);

    @Mapping(source = "email", target = "email", qualifiedByName = "fromEmail")
    @Mapping(source = "phone", target = "phone", qualifiedByName = "fromPhoneNumber")
    UserEntity toEntity(User domain);

    @Named("toEmail")
    default Email toEmail(String email) {
        return email != null ? new Email(email) : null;
    }

    @Named("fromEmail")
    default String fromEmail(Email email) {
        return email != null ? email.getValue() : null;
    }

    @Named("toPhoneNumber")
    default PhoneNumber toPhoneNumber(String phone) {
        return phone != null ? new PhoneNumber(phone) : null;
    }

    @Named("fromPhoneNumber")
    default String fromPhoneNumber(PhoneNumber phone) {
        return phone != null ? phone.getValue() : null;
    }

    @AfterMapping
    default void setAddressUser(@MappingTarget UserEntity entity) {
        if (entity.getAddresses() != null) {
            for (AddressEntity address : entity.getAddresses()) {
                address.setUser(entity);
            }
        }
    }
}
