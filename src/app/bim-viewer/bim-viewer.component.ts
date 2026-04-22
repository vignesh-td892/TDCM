import { AfterViewInit, Component, ElementRef, Input, ViewChild } from '@angular/core';
import * as THREE from 'three';
import { IFCLoader } from 'web-ifc-three/IFCLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CommonModule } from '@angular/common';
import { CommonService } from '../services/common.service';
import { Apiendpoint } from '../api/apiendpoint';
import { environment } from '../environment/environment';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-bim-viewer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bim-viewer.component.html',
  styleUrl: './bim-viewer.component.scss'
})
export class BimViewerComponent implements AfterViewInit {
  @ViewChild('viewer', { static: true }) viewer!: ElementRef<HTMLDivElement>;

  @Input() viewMode: string = '';

  scene!: THREE.Scene;
  camera!: THREE.PerspectiveCamera;
  renderer!: THREE.WebGLRenderer;
  controls!: OrbitControls;
  ifcLoader!: IFCLoader;
  currentModel!: THREE.Object3D;

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  /* ================= MEASUREMENT ================= */
  isMeasuring = false;
  measurePoints: THREE.Vector3[] = [];
  measureLines: THREE.Mesh[] = [];
  measureMarkers: THREE.Mesh[] = [];
  measureLabels: THREE.Sprite[] = [];
  measureVisible = true;
  hoverPoint!: THREE.Mesh;

  /* ================= ANNOTATION ================= */
  isAnnotating = false;
  annotations: THREE.Object3D[] = [];
  annotationVisible = true;
  showNoteInput = false;
  noteText = '';
  pendingAnnotationPoint!: THREE.Vector3;

  constructor(private commonService: CommonService, private actRoute: ActivatedRoute) { }

  ngAfterViewInit(): void {
    this.initScene();
    this.animate();
    this.getIfcFile()
    this.initMeasurementHoverPoint();

    this.renderer.domElement.addEventListener('click', this.onMouseClick.bind(this));
    window.addEventListener('resize', () => this.onResize());
  }

  //get ifc file id by queryparams
  getIfcFile() {
    this.actRoute.queryParams.subscribe((params: any) => {
      if (params['fileId']) {
        const fileId = params['fileId'];
        this.loadIfcFromApi(fileId)
      }
    })
  }

  async loadIfcFromApi(fileId: any) {
    let ifcUrl: any = ''
    this.commonService.getIpcFileById(Apiendpoint.getIpcFileById, fileId).subscribe(async (res: any) => {
      console.log(res)
      ifcUrl = this.onFileClick(res.data.filePath);
      console.log(ifcUrl)
      // Remove previous model
      if (this.currentModel) {
        this.scene.remove(this.currentModel);
      }

      this.currentModel = await this.ifcLoader.loadAsync(ifcUrl) as THREE.Object3D;
      this.scene.add(this.currentModel);
      this.fitCameraToModel(this.currentModel);
      console.log('loaded')
    })
  }

  onFileClick(filePath: string) {
    const baseUrl = environment.baseUrl.replace(/\/api\/$/, '/');
    const fullUrl = baseUrl + filePath;
    return fullUrl;
  }

  /* ================= SCENE ================= */
  initScene() {
    const width = this.viewer.nativeElement.clientWidth;
    const height = this.viewer.nativeElement.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf3f4f6);

    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 10000);
    this.camera.position.set(10, 10, 10);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.viewer.nativeElement.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;

    const light1 = new THREE.AmbientLight(0xffffff, 0.8);
    const light2 = new THREE.DirectionalLight(0xffffff, 0.6);
    light2.position.set(10, 20, 10);

    this.scene.add(light1, light2);

    this.ifcLoader = new IFCLoader();
    this.ifcLoader.ifcManager.setWasmPath('assets/wasm/');
  }

  onResize() {
    const width = this.viewer.nativeElement.clientWidth;
    const height = this.viewer.nativeElement.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();

    this.measureLabels.forEach(label => label.quaternion.copy(this.camera.quaternion));
    this.annotations.forEach(a => {
      if (a.children.length > 1) {
        (a.children[1] as THREE.Sprite).quaternion.copy(this.camera.quaternion);
      }
    });

    this.renderer.render(this.scene, this.camera);
  }

  /* ================= IFC LOAD ================= */
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    const url = URL.createObjectURL(file);

    this.ifcLoader.load(url, model => {
      if (this.currentModel) this.scene.remove(this.currentModel);
      this.currentModel = model;
      this.scene.add(model);
      this.fitCameraToModel(model);
    });
  }

  fitCameraToModel(model: THREE.Object3D) {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const distance = maxDim * 1.5;

    this.camera.position.set(center.x + distance, center.y + distance, center.z + distance);
    this.controls.target.copy(center);
    this.controls.update();
  }

  /* ================= CLICK HANDLER ================= */
  onMouseClick(event: MouseEvent) {
    const rect = this.viewer.nativeElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    if (!this.currentModel) return;
    const intersects = this.raycaster.intersectObject(this.currentModel, true);
    if (!intersects.length) return;

    const point = intersects[0].point.clone();

    /* ---------- ANNOTATION ---------- */
    if (this.isAnnotating) {
      this.pendingAnnotationPoint = point.clone();
      this.noteText = '';
      this.showNoteInput = true;
      return;
    }

    /* ---------- MEASUREMENT ---------- */
    if (this.isMeasuring) {
      this.measurePoints.push(point);
      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xff0000 })
      );
      marker.position.copy(point);
      this.scene.add(marker);
      this.measureMarkers.push(marker);

      if (this.measurePoints.length === 2) {
        this.createMeasurementLine(this.measurePoints[0], this.measurePoints[1]);
        this.measurePoints = [];
      }
    }
  }

  /* ================= MEASUREMENT ================= */
  initMeasurementHoverPoint() {
    this.hoverPoint = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x00ff00 })
    );
    this.hoverPoint.visible = false;
    this.scene.add(this.hoverPoint);

    this.renderer.domElement.addEventListener('pointermove', this.onMouseMove.bind(this));
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isMeasuring || !this.currentModel || !this.measureVisible) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObject(this.currentModel, true);
    this.hoverPoint.visible = intersects.length > 0;
    if (intersects.length) this.hoverPoint.position.copy(intersects[0].point);
  }

  toggleMeasurement() {
    this.isMeasuring = !this.isMeasuring;
    this.isAnnotating = false;
    this.measurePoints = [];
    this.hoverPoint.visible = false;
  }

  createMeasurementLine(p1: THREE.Vector3, p2: THREE.Vector3) {
    const direction = new THREE.Vector3().subVectors(p2, p1);
    const length = direction.length();

    const geometry = new THREE.CylinderGeometry(0.04, 0.04, length, 12);
    const material = new THREE.MeshBasicMaterial({ color: 0x1e3a8a });
    const line = new THREE.Mesh(geometry, material);

    const midpoint = p1.clone().add(p2).multiplyScalar(0.5);
    line.position.copy(midpoint);
    line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    this.scene.add(line);
    this.measureLines.push(line);

    const label = this.createTextSprite(`${p1.distanceTo(p2).toFixed(2)} m`);
    label.position.copy(midpoint.clone().add(new THREE.Vector3(0, 0.3, 0)));
    this.scene.add(label);
    this.measureLabels.push(label);
  }

  toggleMeasurementsVisibility() {
    this.measureVisible = !this.measureVisible;
    [...this.measureLines, ...this.measureMarkers, ...this.measureLabels].forEach(obj => obj.visible = this.measureVisible);
    if (!this.measureVisible) this.hoverPoint.visible = false;
  }

  clearMeasurements() {
    [...this.measureLines, ...this.measureMarkers, ...this.measureLabels].forEach(obj => this.scene.remove(obj));
    this.measureLines = [];
    this.measureMarkers = [];
    this.measureLabels = [];
    this.measurePoints = [];
    this.hoverPoint.visible = false;
  }

  /* ================= ANNOTATION ================= */
  toggleAnnotation() {
    this.isAnnotating = !this.isAnnotating;
    this.isMeasuring = false;
  }

  addAnnotation(position: THREE.Vector3, text: string) {
    const group = new THREE.Group();

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff0000 })
    );
    marker.position.copy(position);

    const label = this.createTextSprite(text);
    label.position.copy(position.clone().add(new THREE.Vector3(0, 0.6, 0)));

    group.add(marker);
    group.add(label);
    this.scene.add(group);
    this.annotations.push(group);
  }

  saveAnnotationNote() {
    if (!this.noteText.trim()) return;
    this.addAnnotation(this.pendingAnnotationPoint, this.noteText.trim());
    this.showNoteInput = false;
  }

  cancelAnnotationNote() {
    this.showNoteInput = false;
  }

  toggleAnnotationsVisibility() {
    this.annotationVisible = !this.annotationVisible;
    this.annotations.forEach(a => (a.visible = this.annotationVisible));
  }

  clearAnnotations() {
    this.annotations.forEach(a => this.scene.remove(a));
    this.annotations = [];
  }

  createTextSprite(text: string): THREE.Sprite {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);

    const texture = new THREE.CanvasTexture(canvas);
    const material = new THREE.SpriteMaterial({ map: texture, depthTest: false });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(2.5, 1.25, 1);
    return sprite;
  }

  setPresetView(type: 'top' | 'front' | 'side' | 'iso') {
    const target = this.controls.target.clone();
    const d = 20;
    switch (type) {
      case 'top': this.camera.position.set(target.x, target.y + d, target.z); break;
      case 'front': this.camera.position.set(target.x, target.y, target.z + d); break;
      case 'side': this.camera.position.set(target.x + d, target.y, target.z); break;
      case 'iso': this.camera.position.set(target.x + d, target.y + d, target.z + d); break;
    }
    this.controls.update();
  }
}
