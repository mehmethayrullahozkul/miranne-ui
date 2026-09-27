package miranne.infra.adapter.out.persistence.mapper;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import javax.annotation.processing.Generated;
import miranne.domain.model.common.UserRole;
import miranne.domain.model.user.Address;
import miranne.domain.model.user.Email;
import miranne.domain.model.user.PhoneNumber;
import miranne.domain.model.user.User;
import miranne.infra.adapter.out.persistence.entity.AddressEntity;
import miranne.infra.adapter.out.persistence.entity.UserEntity;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-09-27T16:05:51+0300",
    comments = "version: 1.6.3, compiler: javac, environment: Java 25.0.1 (Oracle Corporation)"
)
@Component
public class UserPersistenceMapperImpl implements UserPersistenceMapper {

    @Autowired
    private AddressPersistenceMapper addressPersistenceMapper;

    @Override
    public User toDomain(UserEntity entity) {
        if ( entity == null ) {
            return null;
        }

        Email email = null;
        PhoneNumber phone = null;
        List<Address> addresses = null;
        UUID id = null;
        String passwordHash = null;
        String firstName = null;
        String lastName = null;
        UserRole role = null;
        boolean enabled = false;
        Instant createdAt = null;
        Instant updatedAt = null;

        email = toEmail( entity.getEmail() );
        phone = toPhoneNumber( entity.getPhone() );
        addresses = addressPersistenceMapper.toDomainList( entity.getAddresses() );
        id = entity.getId();
        passwordHash = entity.getPasswordHash();
        firstName = entity.getFirstName();
        lastName = entity.getLastName();
        role = entity.getRole();
        enabled = entity.isEnabled();
        createdAt = entity.getCreatedAt();
        updatedAt = entity.getUpdatedAt();

        User user = new User( id, email, passwordHash, firstName, lastName, phone, role, addresses, enabled, createdAt, updatedAt );

        return user;
    }

    @Override
    public UserEntity toEntity(User domain) {
        if ( domain == null ) {
            return null;
        }

        UserEntity.UserEntityBuilder userEntity = UserEntity.builder();

        userEntity.email( fromEmail( domain.getEmail() ) );
        userEntity.phone( fromPhoneNumber( domain.getPhone() ) );
        userEntity.id( domain.getId() );
        userEntity.passwordHash( domain.getPasswordHash() );
        userEntity.firstName( domain.getFirstName() );
        userEntity.lastName( domain.getLastName() );
        userEntity.role( domain.getRole() );
        userEntity.enabled( domain.isEnabled() );
        userEntity.createdAt( domain.getCreatedAt() );
        userEntity.updatedAt( domain.getUpdatedAt() );
        userEntity.addresses( addressListToAddressEntityList( domain.getAddresses() ) );

        UserEntity userEntityResult = userEntity.build();

        setAddressUser( userEntityResult );

        return userEntityResult;
    }

    protected List<AddressEntity> addressListToAddressEntityList(List<Address> list) {
        if ( list == null ) {
            return null;
        }

        List<AddressEntity> list1 = new ArrayList<AddressEntity>( list.size() );
        for ( Address address : list ) {
            list1.add( addressPersistenceMapper.toEntity( address ) );
        }

        return list1;
    }
}
