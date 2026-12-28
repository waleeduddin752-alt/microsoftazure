import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { COURSES } from '../data/courses';

@Component({
  selector: 'app-courses',
  imports: [RouterLink],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses {
  readonly courses = COURSES;
}
