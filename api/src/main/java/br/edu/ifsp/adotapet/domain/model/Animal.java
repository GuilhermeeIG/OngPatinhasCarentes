package br.edu.ifsp.adotapet.domain.model;

import java.util.Objects;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "animal")
public class Animal {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	@NotBlank
	@Size(min = 2, max = 50)
	private String name;
	@Enumerated(EnumType.STRING)
	@NotNull
	private Species species;
	@Size(max = 50)
	private String breed;
	@NotNull
	private Integer age;
	@Enumerated(EnumType.STRING)
	@NotNull
	private Gender gender;
	@Enumerated(EnumType.STRING)
	@NotNull
	private AnimalSize size;
	@Size(max = 300)
	private String description;
	// Foto do animal (endereço http/https). Opcional: sem foto o front mostra um ícone.
	@Size(max = 500)
	@Pattern(regexp = "^(https?://|/)\\S+$", message = "{animal.photoUrl.invalid}")
	private String photoUrl;
	
	@Enumerated(EnumType.STRING)
	private AnimalStatus status;
	private Boolean vaccinated;
	private Boolean neutered;
	@ManyToOne
	@JoinColumn(name = "guardian_id")
	@NotNull
	private Usuario guardian;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public Species getSpecies() {
		return species;
	}

	public void setSpecies(Species species) {
		this.species = species;
	}

	public String getBreed() {
		return breed;
	}

	public void setBreed(String breed) {
		this.breed = breed;
	}

	public Integer getAge() {
		return age;
	}

	public void setAge(Integer age) {
		this.age = age;
	}

	public Gender getGender() {
		return gender;
	}

	public void setGender(Gender gender) {
		this.gender = gender;
	}

	public AnimalSize getSize() {
		return size;
	}

	public void setSize(AnimalSize size) {
		this.size = size;
	}

	public String getDescription() {
		return description;
	}

	public void setDescription(String description) {
		this.description = description;
	}

	public String getPhotoUrl() {
		return photoUrl;
	}

	public void setPhotoUrl(String photoUrl) {
		this.photoUrl = photoUrl;
	}

	public AnimalStatus getStatus() {
		return status;
	}

	public void setStatus(AnimalStatus status) {
		this.status = status;
	}

	public Boolean getVaccinated() {
		return vaccinated;
	}

	public void setVaccinated(Boolean vaccinated) {
		this.vaccinated = vaccinated;
	}

	public Boolean getNeutered() {
		return neutered;
	}

	public void setNeutered(Boolean neutered) {
		this.neutered = neutered;
	}

	public Usuario getGuardian() {
		return guardian;
	}

	public void setGuardian(Usuario guardian) {
		this.guardian = guardian;
	}

	@Override
	public int hashCode() {
		return Objects.hash(id);
	}

	@Override
	public boolean equals(Object obj) {
		if (this == obj)
			return true;
		if (obj == null)
			return false;
		if (getClass() != obj.getClass())
			return false;
		Animal other = (Animal) obj;
		return Objects.equals(id, other.id);
	}

}
