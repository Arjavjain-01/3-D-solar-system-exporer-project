class Planet < ApplicationRecord
  has_many :moons, dependent: :destroy

  validates :name, presence: true, uniqueness: true
  validates :mass, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :radius, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :orbital_period, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :distance_from_sun, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validates :tilt_angle, numericality: true, allow_nil: true
end
